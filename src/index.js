require("dotenv").config();
const Ajv = require("ajv");

const ajv = new Ajv({ allErrors: true, useDefaults: true });

const config = require("./config/config")(ajv);
const logger = require("./logger")(config);

logger.info(config, "config loaded");
