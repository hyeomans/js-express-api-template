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
const initRepositories = require("./repositories/repositories");
const initServices = require("./services/services");
const initControllers = require("./controllers/controllers");
const initQueue = require("./queue/queue");

logger.info(config, "config loaded");

async function main() {
  try {
    const pgBoss = await initQueue(config, logger);
    const repositories = initRepositories(db, pgBoss);
    const services = initServices(repositories, ajv);
    const controllers = initControllers(services);
    const server = initApiServer(config, logger, controllers);
    initTerminus(server, logger, db, config, pgBoss);
    server.listen(config.web.port, config.web.host, () => {
      logger.info({ host: config.web.host, port: config.web.port }, "http server listening");
    });
  } catch (err) {
    logger.error(err);
    process.exit(1);
  }
}

main();
