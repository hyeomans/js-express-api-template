const schema = {
  type: "object",
  properties: {
    env: { type: "string" },
    isDev: { type: "boolean" },
    isProd: { type: "boolean" },
    isTest: { type: "boolean" },
    logLevel: {
      type: "string",
      enum: ["trace", "debug", "info", "warn", "error", "fatal", "silent"],
    },
  },
  required: ["env", "isDev", "isProd", "isTest", "logLevel"],
};

module.exports = schema;
