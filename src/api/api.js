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
 * @param {Object} controllers
 * @param {import("../controllers/widgets.controller")} controllers.widget
 */
module.exports = (config, logger, controllers) => {
  const expressApp = express();

  const oapi = new OpenAPIBackend({
    definition: path.join("misc", "openapi.yml"),
    customizeAjv: () => ajv,
  });

  addMiddleware(expressApp, config, logger);

  oapi.register({
    listWidgets: controllers.widget.list,
    createWidget: controllers.widget.create,
    getWidget: controllers.widget.get,
    updateWidget: controllers.widget.update,
    deleteWidget: controllers.widget.delete,
  });

  oapi.init();

  expressApp.use((req, res) => oapi.handleRequest(req, req, res));

  return http.createServer(expressApp);
};
