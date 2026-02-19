const ApiError = require("../ApiError");

/**
 * @typedef {import("../api/middleware/middleware.types").AppRequest} AppRequest
 * @typedef {import("../api/middleware/middleware.types").AppResponse} AppResponse
 */

class BaseController {
  /**
   * Build context object from request
   * @param {AppRequest} req
   * @param {AppResponse} res
   * @returns {{logger: import("pino").Logger, requestId: string}}
   */
  _buildCtx(req, res) {
    return {
      logger: req.logger,
      requestId: res.locals.reqId,
    };
  }

  /**
   * Handle ApiError and send response
   * @param {AppResponse} res
   * @param {ApiError|Error} err
   */
  _handleError(res, err) {
    if (err instanceof ApiError) {
      return res.status(err.code).json(err.toJSON());
    }
    const internal = ApiError.internal();
    return res.status(internal.code).json(internal.toJSON());
  }
}

module.exports = BaseController;
