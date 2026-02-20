const WidgetsRepository = require("./widgets.repository");

/**
 *
 * @param {import("knex").Knex} db
 * @param {import("pg-boss").PgBoss} [pgBoss]
 */
module.exports = (db, pgBoss) => {
  return {
    widget: new WidgetsRepository(db, pgBoss),
  };
};
