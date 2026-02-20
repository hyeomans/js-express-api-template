const ApiError = require("../ApiError");
const { WIDGET_EVENTS_QUEUE } = require("../queue/queue.constants");
const BaseRepository = require("./base.repository");

/**
 * @typedef {Object} Ctx
 * @property {import("pino").Logger} logger
 * @property {string} requestId
 */

class WidgetsRepository extends BaseRepository {
  /**
   * @param {import("knex").Knex} db
   * @param {import("pg-boss").PgBoss} [pgBoss]
   */
  constructor(db, pgBoss) {
    super(db, pgBoss);
  }

  /**
   * @param {import("knex").Knex.Transaction} trx
   * @param {Ctx} ctx
   * @param {string} eventType
   * @param {number} widgetId
   * @param {Object} data
   */
  async _enqueueWidgetEvent(trx, ctx, eventType, widgetId, data) {
    if (!this.pgBoss) {
      return { eventId: null };
    }
    const { eventId, options } = this._pgBossOptions(trx);

    await this.pgBoss.send(
      WIDGET_EVENTS_QUEUE,
      {
        eventId,
        requestId: ctx.requestId,
        eventType,
        entityId: widgetId,
        data,
      },
      options
    );
    return { eventId };
  }

  /**
   * Find a widget by ID
   * @param {Ctx} ctx
   * @param {number} id
   * @returns {Promise<Object|null>}
   * @throws {ApiError}
   */
  async findById(ctx, id) {
    const { logger } = ctx;
    try {
      const widget = await this.db("widgets").where({ id }).first();
      return widget || null;
    } catch (err) {
      logger.error({ err, id }, "Failed to fetch widget");
      throw ApiError.internal("Failed to fetch widget", "widget_fetch_error");
    }
  }

  /**
   * List widgets with cursor-based pagination
   * @param {Ctx} ctx
   * @param {Object} opts
   * @param {number} opts.limit
   * @param {string} [opts.cursor]
   * @returns {Promise<{data: Object[], nextCursor: string|null, hasMore: boolean}>}
   * @throws {ApiError}
   */
  async list(ctx, { limit, cursor }) {
    const { logger } = ctx;
    try {
      let query = this.db("widgets")
        .orderBy("id", "asc")
        .limit(limit + 1);

      if (cursor) {
        const decoded = JSON.parse(Buffer.from(cursor, "base64").toString());
        query = query.where("id", ">", decoded.id);
      }

      const rows = await query;
      const hasMore = rows.length > limit;
      const data = hasMore ? rows.slice(0, -1) : rows;

      let nextCursor = null;
      if (hasMore && data.length > 0) {
        const lastItem = data[data.length - 1];
        nextCursor = Buffer.from(JSON.stringify({ id: lastItem.id })).toString("base64");
      }

      return { data, nextCursor, hasMore };
    } catch (err) {
      if (err instanceof SyntaxError) {
        throw ApiError.badRequest("Invalid cursor format", "invalid_cursor");
      }
      logger.error({ err, limit, cursor }, "Failed to list widgets");
      throw ApiError.internal("Failed to list widgets", "widget_list_error");
    }
  }

  /**
   * Create a new widget
   * @param {Ctx} ctx
   * @param {Object} data
   * @param {string} data.name
   * @param {string} [data.description]
   * @param {string} [data.status]
   * @returns {Promise<{widget: Object, eventId: string|null}>}
   * @throws {ApiError}
   */
  async create(ctx, data) {
    const { logger } = ctx;
    try {
      return await this.db.transaction(async (trx) => {
        const [widget] = await trx("widgets")
          .insert({
            name: data.name,
            description: data.description || null,
            status: data.status || "active",
          })
          .returning("*");

        const { eventId } = await this._enqueueWidgetEvent(
          trx,
          ctx,
          "widget.v1.created",
          widget.id,
          { widget }
        );

        return { widget, eventId };
      });
    } catch (err) {
      if (err.code === "23505" && err.constraint === "widgets_name_unique") {
        throw ApiError.conflict("Widget name already exists", "widget_conflict");
      }
      logger.error({ err, data }, "Failed to create widget");
      throw ApiError.internal("Failed to create widget", "widget_create_error");
    }
  }

  /**
   * Update a widget by ID
   * @param {Ctx} ctx
   * @param {Object} opts
   * @param {number} opts.id
   * @param {Object} opts.data
   * @returns {Promise<{widget: Object, eventId: string|null}|null>}
   * @throws {ApiError}
   */
  async update(ctx, { id, data }) {
    const { logger } = ctx;
    try {
      return await this.db.transaction(async (trx) => {
        const updateData = { updated_at: trx.fn.now() };
        if (data.name !== undefined) updateData.name = data.name;
        if (data.description !== undefined) updateData.description = data.description;
        if (data.status !== undefined) updateData.status = data.status;

        const [widget] = await trx("widgets").where({ id }).update(updateData).returning("*");

        if (!widget) {
          return null;
        }

        const { eventId } = await this._enqueueWidgetEvent(
          trx,
          ctx,
          "widget.v1.updated",
          widget.id,
          { widget }
        );

        return { widget, eventId };
      });
    } catch (err) {
      if (err.code === "23505" && err.constraint === "widgets_name_unique") {
        throw ApiError.conflict("Widget name already exists", "widget_conflict");
      }
      logger.error({ err, id, data }, "Failed to update widget");
      throw ApiError.internal("Failed to update widget", "widget_update_error");
    }
  }

  /**
   * Delete a widget by ID
   * @param {Ctx} ctx
   * @param {number} id
   * @returns {Promise<{widget: Object, eventId: string|null}|null>}
   * @throws {ApiError}
   */
  async delete(ctx, id) {
    const { logger } = ctx;
    try {
      return await this.db.transaction(async (trx) => {
        const widget = await trx("widgets").where({ id }).first();

        if (!widget) {
          return null;
        }

        await trx("widgets").where({ id }).del();

        const { eventId } = await this._enqueueWidgetEvent(trx, ctx, "widget.v1.deleted", id, {
          widgetId: id,
        });

        return { widget, eventId };
      });
    } catch (err) {
      logger.error({ err, id }, "Failed to delete widget");
      throw ApiError.internal("Failed to delete widget", "widget_delete_error");
    }
  }
}

module.exports = WidgetsRepository;
