const { schema } = require("./config.schema");

/**
 * @param {string} name
 * @param {string | undefined} value
 * @param {number} fallback
 * @returns {number}
 */
function parseIntegerEnv(name, value, fallback) {
  if (value === undefined || value === "") {
    return fallback;
  }
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed)) {
    throw new Error(`configuration validation error: ${name} must be a valid number`);
  }
  return parsed;
}

/**
 * @param {string} name
 * @param {string | undefined} value
 * @param {boolean} fallback
 * @returns {boolean}
 */
function parseBoolean(name, value, fallback) {
  if (value === undefined || value === "") {
    return fallback;
  }
  if (value === "true") {
    return true;
  }
  if (value === "false") {
    return false;
  }
  throw new Error(`configuration validation error: ${name} must be true or false`);
}

/**
 *
 * @param {import("ajv").Ajv} ajv
 * @returns {import("./config.types").AppConfig}
 */
module.exports = function initConfig(ajv) {
  const logLevel = process.env.LOG_LEVEL || "info";
  const env = process.env.NODE_ENV || "development";

  const config = {
    env,
    isDev: env === "development",
    isProd: env === "production",
    isTest: env === "test",
    logLevel,
    web: {
      port: parseIntegerEnv("WEB_PORT", process.env.WEB_PORT, 3000),
      host: process.env.WEB_HOST || "0.0.0.0",
      autoLogging: parseBoolean("WEB_AUTO_LOGGING", process.env.WEB_AUTO_LOGGING, true),
      healthCheckTimeoutMs: parseIntegerEnv(
        "WEB_HEALTH_CHECK_TIMEOUT_MS",
        process.env.WEB_HEALTH_CHECK_TIMEOUT_MS,
        1000
      ),
      shutdownTimeoutMs: parseIntegerEnv(
        "WEB_SHUTDOWN_TIMEOUT_MS",
        process.env.WEB_SHUTDOWN_TIMEOUT_MS,
        10000
      ),
    },
    database: {
      host: process.env.DB_HOST,
      port: parseIntegerEnv("DB_PORT", process.env.DB_PORT, 5432),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    },
    queue: {
      enabled: parseBoolean("PG_BOSS_ENABLED", process.env.PG_BOSS_ENABLED, true),
      schema: process.env.PG_BOSS_SCHEMA || "pgboss",
      retryLimit: parseIntegerEnv("PG_BOSS_RETRY_LIMIT", process.env.PG_BOSS_RETRY_LIMIT, 10),
      retryDelaySec: parseIntegerEnv(
        "PG_BOSS_RETRY_DELAY_SEC",
        process.env.PG_BOSS_RETRY_DELAY_SEC,
        5
      ),
    },
  };

  const validate = ajv.compile(schema);
  const valid = validate(config);
  if (!valid) {
    throw new Error(`configuration validation error: ${ajv.errorsText(validate.errors)}`);
  }
  return config;
};
