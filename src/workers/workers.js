require("dotenv").config();
const Ajv = require("ajv");
const addFormats = require("ajv-formats");
const ajvErrors = require("ajv-errors");

const initConfig = require("../config/config");
const initLogger = require("../logger");
const initQueue = require("../queue/queue");
const { WIDGET_EVENTS_QUEUE } = require("../queue/queue.constants");

const ajv = new Ajv({ allErrors: true, useDefaults: true });
addFormats(ajv);
ajvErrors(ajv);

const config = initConfig(ajv);
const logger = initLogger(config);

/**
 * @param {import("pino").Logger} baseLogger
 * @param {import("pg-boss").JobWithMetadata<any>} job
 */
async function handleWidgetEvent(baseLogger, job) {
  const payload = job.data || {};
  const jobLogger = baseLogger.child({
    request_id: payload.requestId || null,
    event_id: payload.eventId || null,
    event_type: payload.eventType || null,
    queue: WIDGET_EVENTS_QUEUE,
    job_id: job.id,
  });

  jobLogger.info(
    {
      entityId: payload.entityId || null,
    },
    "processing widget queue event"
  );
}

async function main() {
  let pgBoss;
  let isShuttingDown = false;
  const workerLogger = logger.child({ component: "workers" });

  const shutdown = async (signal, exitCode) => {
    if (isShuttingDown) {
      return;
    }
    isShuttingDown = true;

    workerLogger.info({ signal }, "worker shutdown started");

    if (pgBoss) {
      await pgBoss.stop();
    }

    workerLogger.info("worker shutdown completed");
    process.exit(exitCode);
  };

  process.on("SIGINT", () => {
    shutdown("SIGINT", 0).catch((err) => {
      workerLogger.error({ err }, "worker shutdown failed");
      process.exit(1);
    });
  });

  process.on("SIGTERM", () => {
    shutdown("SIGTERM", 0).catch((err) => {
      workerLogger.error({ err }, "worker shutdown failed");
      process.exit(1);
    });
  });

  process.on("unhandledRejection", (err) => {
    workerLogger.error({ err }, "unhandled rejection in worker process");
  });

  process.on("uncaughtException", (err) => {
    workerLogger.error({ err }, "uncaught exception in worker process");
    shutdown("uncaughtException", 1).catch(() => {
      process.exit(1);
    });
  });

  try {
    pgBoss = await initQueue(config, logger);
    if (!pgBoss) {
      workerLogger.warn("worker is disabled because queue is disabled");
      return;
    }

    await pgBoss.work(WIDGET_EVENTS_QUEUE, async (jobs) => {
      const workItems = Array.isArray(jobs) ? jobs : [jobs];
      for (const job of workItems) {
        await handleWidgetEvent(workerLogger, job);
      }
    });

    workerLogger.info({ queue: WIDGET_EVENTS_QUEUE }, "worker subscribed to queue");
  } catch (err) {
    workerLogger.error({ err }, "worker bootstrap failed");
    process.exit(1);
  }
}

main();
