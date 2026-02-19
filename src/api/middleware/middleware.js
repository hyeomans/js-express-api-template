const express = require("express");
const compression = require("compression");
const helmet = require("helmet");
const cors = require("cors");
const pinoHttp = require("pino-http");
const envMiddleware = require("./env");
const reqIdMiddleware = require("./reqId");
const requestLoggerMiddleware = require("./requestLogger");

/**
 *
 * @param {import("express").Express} expressApp
 * @param {import("../../config/config.types").AppConfig} config
 * @param {import("pino").Logger} logger
 */
module.exports = function addMiddleware(expressApp, config, logger) {
  expressApp.use(envMiddleware(config));
  expressApp.use(reqIdMiddleware);
  expressApp.use(
    pinoHttp({
      logger,
      autoLogging: config.web.autoLogging,
      genReqId: (_, res) => res.locals.reqId,
      customProps: (_, res) => ({ request_id: res.locals.reqId }),
    })
  );
  expressApp.use(requestLoggerMiddleware(logger));
  expressApp.disable("x-powered-by");
  expressApp.use(compression());

  expressApp.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      crossOriginOpenerPolicy: true,
      crossOriginResourcePolicy: { policy: "same-origin" },
      dnsPrefetchControl: { allow: false },
      frameguard: { action: "deny" },
      hsts: config.isProd ? { maxAge: 31536000, includeSubDomains: true, preload: true } : false,
      ieNoOpen: true,
      noSniff: true,
      originAgentCluster: true,
      permittedCrossDomainPolicies: { permittedPolicies: "none" },
      referrerPolicy: { policy: "no-referrer" },
      xssFilter: true,
    })
  );
  expressApp.use(cors());
  expressApp.use(express.urlencoded({ extended: true }));
  expressApp.use(express.json());

  if (config.isProd) {
    expressApp.set("trust proxy", 1);
  }
};
