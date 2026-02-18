require("dotenv").config();
const path = require("path");

/**
 * @param {string} name
 * @param {string | undefined} value
 * @returns {string}
 */
function getRequiredEnv(name, value) {
  const normalized = (value || "").trim();
  if (!normalized) {
    throw new Error(`${name} must be provided and cannot be empty`);
  }
  return normalized;
}

/**
 * @param {string | undefined} value
 * @returns {number}
 */
function getDbPort(value) {
  const port = Number.parseInt(value || "", 10);
  if (Number.isNaN(port)) {
    throw new Error("DB_PORT must be a valid number");
  }
  return port;
}

const connection = {
  host: getRequiredEnv("DB_HOST", process.env.DB_HOST),
  port: getDbPort(process.env.DB_PORT),
  user: getRequiredEnv("DB_USER", process.env.DB_USER),
  password: getRequiredEnv("DB_PASSWORD", process.env.DB_PASSWORD),
  database: getRequiredEnv("DB_NAME", process.env.DB_NAME),
};

const baseConfig = {
  client: "pg",
  connection,
  migrations: {
    directory: path.join(__dirname, "migrations"),
    tableName: "knex_migrations",
  },
  pool: {
    min: 2,
    max: 10,
  },
};

module.exports = baseConfig;
