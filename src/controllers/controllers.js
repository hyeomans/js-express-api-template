const WidgetsController = require("./widgets.controller");

module.exports = (services) => {
  return {
    widget: new WidgetsController(services),
  };
};
