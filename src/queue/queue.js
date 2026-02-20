const { PgBoss } = require("pg-boss");
const { WIDGET_EVENTS_QUEUE } = require("./queue.constants");

/**
 *
 * @param {import("../config/config.types").AppConfig} config
 * @param {import("pino").Logger} logger
 * @returns {Promise<import("pg-boss").PgBoss>}
 */
module.exports = async function initQueue(config, logger) {
  /**
   * @type {PgBoss.Options}
   */
  const pgBossConnection = {
    host: config.database.host,
    port: config.database.port,
    user: config.database.user,
    password: config.database.password,
    database: config.database.database,
  };

  const pgBoss = new PgBoss({
    ...pgBossConnection,
    schema: "pgboss",
  });

  const queueLogger = logger.child({ component: "pg-boss" });
  pgBoss.on("error", (err) => {
    queueLogger.error({ err }, "pg-boss runtime error");
  });
  pgBoss.on("warning", (warning) => {
    queueLogger.warn({ warning }, "pg-boss warning");
  });

  await pgBoss.start();
  await pgBoss.createQueue(WIDGET_EVENTS_QUEUE);
  return pgBoss;
};
