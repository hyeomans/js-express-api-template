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
  },
  required: ["env", "isDev", "isProd", "isTest", "logLevel", "web"],
};

module.exports = { schema, LOG_LEVELS };
