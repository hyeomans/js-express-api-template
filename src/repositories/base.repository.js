const { randomUUID } = require("node:crypto");

class BaseRepository {
  /**
   * @param {import("knex").Knex} db
   * @param {import("pg-boss").PgBoss} [pgBoss]
   */
  constructor(db, pgBoss) {
    this.db = db;
    this.pgBoss = pgBoss;
  }

  /**
   * @param {import("knex").Knex.Transaction} trx
   */
  _createTxDbWrapper(trx) {
    return {
      executeSql: async (text, values) => {
        const connection = await trx.client.acquireConnection();
        try {
          const result = await trx.client.query(connection, {
            sql: text,
            bindings: values ?? [],
          });
          return result.response;
        } finally {
          await trx.client.releaseConnection(connection);
        }
      },
    };
  }

  /**
   * @param {import("knex").Knex.Transaction} trx
   * @returns {{ eventId: string, options: import("pg-boss").SendOptions }}
   */
  _pgBossOptions(trx) {
    const eventId = randomUUID();
    return {
      eventId,
      options: {
        db: this._createTxDbWrapper(trx),
        singletonKey: eventId,
      },
    };
  }
}

module.exports = BaseRepository;
