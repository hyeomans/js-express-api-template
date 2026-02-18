const pino = require("pino");

module.exports = function createLogger(config) {
  const pinoConfig = {
    redact: [],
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
