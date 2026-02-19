const ApiError = require("../ApiError");

/**
 * @typedef {Object} Ctx
 * @property {import("pino").Logger} logger
 * @property {string} requestId
 */

class WidgetsRepository {
  /**
   * @param {import("knex").Knex} db
   */
  constructor(db) {
    this.db = db;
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
   * @returns {Promise<Object>}
   * @throws {ApiError}
   */
  async create(ctx, data) {
    const { logger, requestId } = ctx;
    try {
      return await this.db.transaction(async (trx) => {
        const [widget] = await trx("widgets")
          .insert({
            name: data.name,
            description: data.description || null,
            status: data.status || "active",
          })
          .returning("*");

        await trx("outbox").insert({
          type: "widget.v1.created",
          payload: JSON.stringify({ widgetId: widget.id, widget }),
          request_id: requestId,
          status: "pending",
        });

        return widget;
      });
    } catch (err) {
      if (err.code === "23505" && err.constraint === "widgets_name_unique") {
        throw ApiError.conflict("Widget name already exists", "widget_conflict");
      }
      if (err.code === "23505" && err.constraint === "outbox_request_id_unique") {
        throw ApiError.conflict("Duplicate request", "duplicate_request");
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
   * @returns {Promise<Object|null>}
   * @throws {ApiError}
   */
  async update(ctx, { id, data }) {
    const { logger, requestId } = ctx;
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

        await trx("outbox").insert({
          type: "widget.v1.updated",
          request_id: requestId,
          payload: JSON.stringify({ widgetId: widget.id, widget }),
          status: "pending",
        });

        return widget;
      });
    } catch (err) {
      if (err.code === "23505" && err.constraint === "widgets_name_unique") {
        throw ApiError.conflict("Widget name already exists", "widget_conflict");
      }
      if (err.code === "23505" && err.constraint === "outbox_request_id_unique") {
        throw ApiError.conflict("Duplicate request", "duplicate_request");
      }
      logger.error({ err, id, data }, "Failed to update widget");
      throw ApiError.internal("Failed to update widget", "widget_update_error");
    }
  }

  /**
   * Delete a widget by ID
   * @param {Ctx} ctx
   * @param {number} id
   * @returns {Promise<Object|null>}
   * @throws {ApiError}
   */
  async delete(ctx, id) {
    const { logger, requestId } = ctx;
    try {
      return await this.db.transaction(async (trx) => {
        const widget = await trx("widgets").where({ id }).first();

        if (!widget) {
          return null;
        }

        await trx("widgets").where({ id }).del();

        await trx("outbox").insert({
          type: "widget.v1.deleted",
          request_id: requestId,
          payload: JSON.stringify({ widgetId: id }),
          status: "pending",
        });

        return widget;
      });
    } catch (err) {
      if (err.code === "23505" && err.constraint === "outbox_request_id_unique") {
        throw ApiError.conflict("Duplicate request", "duplicate_request");
      }
      logger.error({ err, id }, "Failed to delete widget");
      throw ApiError.internal("Failed to delete widget", "widget_delete_error");
    }
  }
}

module.exports = WidgetsRepository;
