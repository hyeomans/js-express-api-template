require("dotenv").config();
const Ajv = require("ajv");
const addFormats = require("ajv-formats");
const ajvErrors = require("ajv-errors");
const initDb = require("./db/db");

const ajv = new Ajv({ allErrors: true, useDefaults: true });
addFormats(ajv);
ajvErrors(ajv);

const config = require("./config/config")(ajv);
const logger = require("./logger")(config);
const db = initDb();

logger.info(config, "config loaded");
