const express = require("express");
const http = require("http");
const addMiddleware = require("./middleware/middleware");

/**
 * @param {import("../config/config.types").AppConfig} config
 * @param {import("pino").Logger} logger
 */
module.exports = (config, logger) => {
  const expressApp = express();

  addMiddleware(expressApp, config, logger);

  return http.createServer(expressApp);
};
