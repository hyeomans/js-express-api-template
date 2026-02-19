const WidgetsRepository = require("./widgets.repository");

/**
 *
 * @param {import("knex").Knex} db
 */
module.exports = (db) => {
  return {
    widget: new WidgetsRepository(db),
  };
};
