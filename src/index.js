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
const initTerminus = require("./terminus");
const initApiServer = require("./api/api");

logger.info(config, "config loaded");

function main() {
  try {
    const server = initApiServer(config, logger);
    initTerminus(server, logger, db, config);
    server.listen(config.web.port, config.web.host, () => {
      logger.info({ host: config.web.host, port: config.web.port }, "http server listening");
    });
  } catch (err) {
    logger.error(err);
    process.exit(1);
  }
}

main();
