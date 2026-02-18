const express = require("express");
const http = require("http");
const path = require("path");
const Ajv = require("ajv");
const addFormats = require("ajv-formats");
const { OpenAPIBackend } = require("openapi-backend");
const addMiddleware = require("./middleware/middleware");

const ajv = new Ajv();
addFormats(ajv);

/**
 * @param {import("../config/config.types").AppConfig} config
 * @param {import("pino").Logger} logger
 */
module.exports = (config, logger) => {
  const expressApp = express();

  const oapi = new OpenAPIBackend({
    definition: path.join("misc", "openapi.yml"),
    customizeAjv: () => ajv,
  });

  addMiddleware(expressApp, config, logger);

  oapi.register({
    listWidgets: (c, req, res) => res.status(200).json({ result: "ok" }),
    createWidget: (c, req, res) => res.status(201).json({ result: "ok" }),
    getWidget: (c, req, res) => res.status(200).json({ result: "ok " }),
    updateWidget: (c, req, res) => res.status(200).json({ result: "ok" }),
    deleteWidget: (c, req, res) => res.status(201),
  });

  oapi.init();

  expressApp.use((req, res) => oapi.handleRequest(req, req, res));

  return http.createServer(expressApp);
};
