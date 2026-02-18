const { schema } = require("./config.schema");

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
  };

  const validate = ajv.compile(schema);
  const valid = validate(config);
  if (!valid) {
    throw new Error(`configuration validation error: ${ajv.errorsText(validate.errors)}`);
  }
  return config;
};
