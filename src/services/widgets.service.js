const ApiError = require("../ApiError");
const { createSchema, updateSchema, listSchema } = require("./widget.schemas");

/**
 * @typedef {Object} Ctx
 * @property {import("pino").Logger} logger
 * @property {string} requestId
 */

/**
 * @typedef {Object} Repositories
 * @property {import("../repositories/widgets.repository")} widget
 */

class WidgetsService {
  /**
   * @param {Repositories} repositories
   * @param {import("ajv").Ajv} ajv
   */
  constructor(repositories, ajv) {
    this.widgetsRepo = repositories.widget;
    this.ajv = ajv;

    this.validateCreate = ajv.compile(createSchema);
    this.validateUpdate = ajv.compile(updateSchema);
    this.validateList = ajv.compile(listSchema);
  }

  /**
   * Get a widget by ID
   * @param {Ctx} ctx
   * @param {number} id
   * @returns {Promise<Object>}
   * @throws {ApiError}
   */
  async get(ctx, id) {
    try {
      const widget = await this.widgetsRepo.findById(ctx, id);

      if (!widget) {
        throw ApiError.notFound("Widget not found", "widget_not_found");
      }

      return widget;
    } catch (err) {
      if (err instanceof ApiError) throw err;
      ctx.logger.error({ err, id }, "Unexpected error in get widget");
      throw ApiError.internal("Failed to get widget", "widget_get_error");
    }
  }

  /**
   * List widgets with cursor-based pagination
   * @param {Ctx} ctx
   * @param {Object} opts
   * @param {number} [opts.limit]
   * @param {string} [opts.cursor]
   * @returns {Promise<{data: Object[], pagination: {nextCursor: string|null, hasMore: boolean, limit: number}}>}
   * @throws {ApiError}
   */
  async list(ctx, opts = {}) {
    const valid = this.validateList(opts);
    if (!valid) {
      const errors = this.ajv.errorsText(this.validateList.errors);
      throw ApiError.badRequest(errors, "validation_error");
    }

    try {
      const limit = opts.limit || 20;
      const result = await this.widgetsRepo.list(ctx, {
        limit,
        cursor: opts.cursor,
      });

      return {
        data: result.data,
        pagination: {
          nextCursor: result.nextCursor,
          hasMore: result.hasMore,
          limit,
        },
      };
    } catch (err) {
      if (err instanceof ApiError) throw err;
      ctx.logger.error({ err, opts }, "Unexpected error in list widgets");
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
    const valid = this.validateCreate(data);
    if (!valid) {
      const errors = this.ajv.errorsText(this.validateCreate.errors);
      throw ApiError.badRequest(errors, "validation_error");
    }

    try {
      const result = await this.widgetsRepo.create(ctx, data);
      return result.widget;
    } catch (err) {
      if (err instanceof ApiError) throw err;
      ctx.logger.error({ err, data }, "Unexpected error in create widget");
      throw ApiError.internal("Failed to create widget", "widget_create_error");
    }
  }

  /**
   * Update a widget by ID
   * @param {Ctx} ctx
   * @param {number} id
   * @param {Object} data
   * @param {string} [data.name]
   * @param {string} [data.description]
   * @param {string} [data.status]
   * @returns {Promise<Object>}
   * @throws {ApiError}
   */
  async update(ctx, id, data) {
    const valid = this.validateUpdate(data);
    if (!valid) {
      const errors = this.ajv.errorsText(this.validateUpdate.errors);
      throw ApiError.badRequest(errors, "validation_error");
    }

    try {
      const result = await this.widgetsRepo.update(ctx, { id, data });

      if (!result) {
        throw ApiError.notFound("Widget not found", "widget_not_found");
      }

      return result.widget;
    } catch (err) {
      if (err instanceof ApiError) throw err;
      ctx.logger.error({ err, id, data }, "Unexpected error in update widget");
      throw ApiError.internal("Failed to update widget", "widget_update_error");
    }
  }

  /**
   * Delete a widget by ID
   * @param {Ctx} ctx
   * @param {number} id
   * @returns {Promise<void>}
   * @throws {ApiError}
   */
  async delete(ctx, id) {
    try {
      const result = await this.widgetsRepo.delete(ctx, id);

      if (!result) {
        throw ApiError.notFound("Widget not found", "widget_not_found");
      }
    } catch (err) {
      if (err instanceof ApiError) throw err;
      ctx.logger.error({ err, id }, "Unexpected error in delete widget");
      throw ApiError.internal("Failed to delete widget", "widget_delete_error");
    }
  }
}

module.exports = WidgetsService;
