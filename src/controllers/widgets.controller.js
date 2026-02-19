const BaseController = require("./base.controller");

/**
 * @typedef {Object} Services
 * @property {import("../services/widgets.service")} widget
 */

class WidgetsController extends BaseController {
  /**
   * @param {Services} services
   */
  constructor(services) {
    super();
    this.widgetService = services.widget;
  }

  /**
   * List widgets
   * @param {import("openapi-backend").Context} c
   * @param {import("../api/middleware/middleware.types").AppRequest} req
   * @param {import("../api/middleware/middleware.types").AppResponse} res
   */
  list = async (c, req, res) => {
    try {
      const ctx = this._buildCtx(req, res);
      const { limit, cursor } = c.request.query;

      const result = await this.widgetService.list(ctx, {
        limit: limit ? parseInt(limit, 10) : undefined,
        cursor,
      });

      return res.status(200).json(result);
    } catch (err) {
      return this._handleError(res, err);
    }
  };

  /**
   * Get a widget by ID
   * @param {import("openapi-backend").Context} c
   * @param {import("../api/middleware/middleware.types").AppRequest} req
   * @param {import("../api/middleware/middleware.types").AppResponse} res
   */
  get = async (c, req, res) => {
    try {
      const ctx = this._buildCtx(req, res);
      const { widgetId } = c.request.params;

      const widget = await this.widgetService.get(ctx, parseInt(widgetId, 10));

      return res.status(200).json(widget);
    } catch (err) {
      return this._handleError(res, err);
    }
  };

  /**
   * Create a widget
   * @param {import("openapi-backend").Context} c
   * @param {import("../api/middleware/middleware.types").AppRequest} req
   * @param {import("../api/middleware/middleware.types").AppResponse} res
   */
  create = async (c, req, res) => {
    try {
      const ctx = this._buildCtx(req, res);
      const data = c.request.requestBody;

      const widget = await this.widgetService.create(ctx, data);

      return res.status(201).json(widget);
    } catch (err) {
      return this._handleError(res, err);
    }
  };

  /**
   * Update a widget
   * @param {import("openapi-backend").Context} c
   * @param {import("../api/middleware/middleware.types").AppRequest} req
   * @param {import("../api/middleware/middleware.types").AppResponse} res
   */
  update = async (c, req, res) => {
    try {
      const ctx = this._buildCtx(req, res);
      const { widgetId } = c.request.params;
      const data = c.request.requestBody;

      const widget = await this.widgetService.update(ctx, parseInt(widgetId, 10), data);

      return res.status(200).json(widget);
    } catch (err) {
      return this._handleError(res, err);
    }
  };

  /**
   * Delete a widget
   * @param {import("openapi-backend").Context} c
   * @param {import("../api/middleware/middleware.types").AppRequest} req
   * @param {import("../api/middleware/middleware.types").AppResponse} res
   */
  delete = async (c, req, res) => {
    try {
      const ctx = this._buildCtx(req, res);
      const { widgetId } = c.request.params;

      await this.widgetService.delete(ctx, parseInt(widgetId, 10));

      return res.status(204).send();
    } catch (err) {
      return this._handleError(res, err);
    }
  };
}

module.exports = WidgetsController;
