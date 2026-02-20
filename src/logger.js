const pino = require("pino");

/**
 *
 * @param {import("./config/config.types").AppConfig} config
 * @returns {import("pino").Logger}
 */
module.exports = function createLogger(config) {
  const pinoConfig = {
    redact: ["database.password"],
  };

  pinoConfig.level = config.logLevel;

  if (config.isDev) {
    pinoConfig.transport = {
      target: "pino-pretty",
      options: {
        colorize: true,
      },
    };
  }

  const logger = pino(pinoConfig);
  return logger;
};
