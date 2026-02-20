const path = require("path");
const knex = require("knex");
const { PostgreSqlContainer } = require("@testcontainers/postgresql");
const { PgBoss } = require("pg-boss");
const { WIDGET_EVENTS_QUEUE } = require("../queue/queue.constants");

const REPOSITORY_TEST_DB_GLOBAL = "__REPOSITORY_TEST_DB__";
const REPOSITORY_TEST_CONTAINER_GLOBAL = "__REPOSITORY_TEST_CONTAINER__";
const REPOSITORY_TEST_PGBOSS_GLOBAL = "__REPOSITORY_TEST_PGBOSS__";

function isRepositoryTestFile() {
  if (typeof expect === "undefined") {
    return false;
  }
  const testPath = expect.getState().testPath || "";
  return testPath.includes(`${path.sep}src${path.sep}repositories${path.sep}`);
}

function getRequiredEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is required for repository tests`);
  }
  return value;
}

function getConnection() {
  return {
    host: getRequiredEnv("TEST_DB_HOST"),
    port: Number.parseInt(getRequiredEnv("TEST_DB_PORT"), 10),
    user: getRequiredEnv("TEST_DB_USER"),
    password: getRequiredEnv("TEST_DB_PASSWORD"),
    database: getRequiredEnv("TEST_DB_NAME"),
  };
}

/**
 * @param {import("knex").Knex} db
 * @returns {Promise<void>}
 */
async function truncateAllTables(db) {
  const { rows } = await db.raw(`
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = 'public'
      AND tablename NOT IN ('knex_migrations', 'knex_migrations_lock')
  `);

  if (!rows.length) {
    return;
  }

  const tables = rows.map((row) => `"${row.tablename}"`).join(", ");
  await db.raw(`TRUNCATE TABLE ${tables} RESTART IDENTITY CASCADE`);
}

async function globalSetup() {
  if (globalThis[REPOSITORY_TEST_CONTAINER_GLOBAL]) {
    return async () => {};
  }

  const container = await new PostgreSqlContainer("postgres:16-alpine").start();
  globalThis[REPOSITORY_TEST_CONTAINER_GLOBAL] = container;

  process.env.TEST_DB_HOST = container.getHost();
  process.env.TEST_DB_PORT = String(container.getMappedPort(5432));
  process.env.TEST_DB_USER = container.getUsername();
  process.env.TEST_DB_PASSWORD = container.getPassword();
  process.env.TEST_DB_NAME = container.getDatabase();

  return async () => {
    const activeContainer = globalThis[REPOSITORY_TEST_CONTAINER_GLOBAL];
    if (activeContainer) {
      await activeContainer.stop();
      delete globalThis[REPOSITORY_TEST_CONTAINER_GLOBAL];
    }
  };
}

if (typeof beforeAll === "function") {
  beforeAll(async () => {
    if (!isRepositoryTestFile()) {
      return;
    }

    if (globalThis[REPOSITORY_TEST_DB_GLOBAL]) {
      return;
    }

    const db = knex({
      client: "pg",
      connection: getConnection(),
      migrations: {
        directory: path.join(__dirname, "../db/migrations"),
      },
    });

    await db.migrate.latest();
    globalThis[REPOSITORY_TEST_DB_GLOBAL] = db;

    const pgBoss = new PgBoss({
      ...getConnection(),
      schema: "pgboss",
    });
    await pgBoss.start();
    await pgBoss.createQueue(WIDGET_EVENTS_QUEUE);
    globalThis[REPOSITORY_TEST_PGBOSS_GLOBAL] = pgBoss;
  });

  beforeEach(async () => {
    if (!isRepositoryTestFile()) {
      return;
    }

    const db = globalThis[REPOSITORY_TEST_DB_GLOBAL];
    if (!db) {
      throw new Error("Repository test database is not initialized");
    }
    await truncateAllTables(db);

    const pgBoss = globalThis[REPOSITORY_TEST_PGBOSS_GLOBAL];
    if (pgBoss) {
      await pgBoss.deleteAllJobs(WIDGET_EVENTS_QUEUE);
    }
  });

  afterAll(async () => {
    if (!isRepositoryTestFile()) {
      return;
    }

    const db = globalThis[REPOSITORY_TEST_DB_GLOBAL];
    const pgBoss = globalThis[REPOSITORY_TEST_PGBOSS_GLOBAL];

    if (pgBoss) {
      await pgBoss.stop();
      delete globalThis[REPOSITORY_TEST_PGBOSS_GLOBAL];
    }

    if (db) {
      await db.destroy();
      delete globalThis[REPOSITORY_TEST_DB_GLOBAL];
    }
  });
}

module.exports = globalSetup;
