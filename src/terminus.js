const { createTerminus } = require("@godaddy/terminus");

/**
 * @template T
 * @param {Promise<T>} promise
 * @param {number} timeoutMs
 * @param {string} message
 * @returns {Promise<T>}
 */
async function withTimeout(promise, timeoutMs, message) {
  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error(message));
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * @param {import("http").Server} server
 * @param {import("pino").Logger} logger
 * @param {import("knex").Knex} db
 * @param {import("./config/config.types").AppConfig} config
 * @param {import("pg-boss").PgBoss} [pgBoss]
 */
function initTerminus(server, logger, db, config, pgBoss) {
  const options = {
    signals: ["SIGINT", "SIGBREAK", "SIGHUP", "SIGTERM"],
    timeout: config.web.shutdownTimeoutMs,
    onSignal: async () => {
      logger.info("server is starting cleanup");

      if (pgBoss) {
        try {
          await pgBoss.stop({
            close: true,
            graceful: true,
            timeout: config.web.shutdownTimeoutMs,
          });
        } catch (err) {
          logger.error({ err }, "pg-boss cleanup failed");
          throw err;
        }
      }

      try {
        await db.destroy();
      } catch (err) {
        logger.error({ err }, "database cleanup failed");
        throw err;
      }
    },
    onShutdown: async () => {
      logger.info("cleanup finished, server is shutting down");
    },
    healthChecks: {
      "/i/live": async () => {
        return { status: "ok" };
      },
      "/i/ready": async () => {
        await withTimeout(
          db.raw("SELECT 1"),
          config.web.healthCheckTimeoutMs,
          "database health check timed out"
        );
        return { status: "ok" };
      },
      "/i/health": async () => {
        await withTimeout(
          db.raw("SELECT 1"),
          config.web.healthCheckTimeoutMs,
          "database health check timed out"
        );
        return { status: "ok" };
      },
    },
  };
  createTerminus(server, options);
}

module.exports = initTerminus;
