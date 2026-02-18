const LOG_LEVELS = ["trace", "debug", "info", "warn", "error", "fatal", "silent"];

const schema = {
  type: "object",
  properties: {
    env: { type: "string" },
    isDev: { type: "boolean" },
    isProd: { type: "boolean" },
    isTest: { type: "boolean" },
    logLevel: {
      type: "string",
      enum: LOG_LEVELS,
    },
  },
  required: ["env", "isDev", "isProd", "isTest", "logLevel"],
};

module.exports = { schema, LOG_LEVELS };
