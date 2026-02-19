const express = require("express");
const http = require("http");
const path = require("path");
const Ajv = require("ajv");
const addFormats = require("ajv-formats");
const { OpenAPIBackend } = require("openapi-backend");
const addMiddleware = require("./middleware/middleware");
const errorHandler = require("./middleware/errorHandler");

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
    notFound: (_, req, res) => {
      res.status(404).json({
        code: 404,
        message: "Not found",
        title: "not_found",
      });
    },
  });

  oapi.init();

  expressApp.use(async (req, res, next) => {
    try {
      await oapi.handleRequest(req, req, res);
    } catch (err) {
      next(err);
    }
  });

  expressApp.use(errorHandler(logger));

  return http.createServer(expressApp);
};
