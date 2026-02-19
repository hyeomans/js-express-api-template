/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("outbox", (table) => {
    table.bigIncrements("id").primary();
    table.string("type", 100).notNullable();
    table.jsonb("payload").notNullable();
    table.text("request_id").notNullable();
    table.string("status", 20).notNullable().defaultTo("pending");
    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.unique("request_id", { indexName: "outbox_request_id_unique" });
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTable("outbox");
};
