const knexfile = require("./knexfile");
const Knex = require("knex");

let db;
/**
 *
 * @returns {import("knex").Knex}
 */
function initDb() {
  if (!db) {
    db = Knex(knexfile);
  }
  return db;
}

module.exports = initDb;
