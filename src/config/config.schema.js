const LOG_LEVELS = ["trace", "debug", "info", "warn", "error", "fatal", "silent"];

const schema = {
  type: "object",
  additionalProperties: false,
  properties: {
    env: { type: "string" },
    isDev: { type: "boolean" },
    isProd: { type: "boolean" },
    isTest: { type: "boolean" },
    logLevel: {
      type: "string",
      enum: LOG_LEVELS,
    },
    web: {
      type: "object",
      additionalProperties: false,
      properties: {
        port: { type: "integer", minimum: 1, maximum: 65535 },
        host: { type: "string", minLength: 1 },
        autoLogging: { type: "boolean" },
        healthCheckTimeoutMs: { type: "integer", minimum: 1 },
        shutdownTimeoutMs: { type: "integer", minimum: 1 },
      },
      required: ["host", "port", "autoLogging", "healthCheckTimeoutMs", "shutdownTimeoutMs"],
    },
    database: {
      type: "object",
      additionalProperties: false,
      properties: {
        host: { type: "string", minLength: 1 },
        port: { type: "integer", minimum: 1, maximum: 65535 },
        user: { type: "string", minLength: 1 },
        password: { type: "string" },
        database: { type: "string", minLength: 1 },
      },
      required: ["host", "port", "user", "password", "database"],
    },
    queue: {
      type: "object",
      additionalProperties: false,
      properties: {
        enabled: { type: "boolean" },
        schema: { type: "string", minLength: 1 },
        retryLimit: { type: "integer", minimum: 0 },
        retryDelaySec: { type: "integer", minimum: 0 },
      },
      required: ["enabled", "schema", "retryLimit", "retryDelaySec"],
    },
  },
  required: ["env", "isDev", "isProd", "isTest", "logLevel", "web", "database", "queue"],
};

module.exports = { schema, LOG_LEVELS };
