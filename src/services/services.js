const WidgetsService = require("./widgets.service");

module.exports = (repositories, ajv) => {
  return {
    widget: new WidgetsService(repositories, ajv),
  };
};
