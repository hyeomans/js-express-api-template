const ApiError = require("../../ApiError");

/**
 * @param {import("pino").Logger} logger
 * @returns {import("express").ErrorRequestHandler}
 */
module.exports = function createErrorHandler(logger) {
  /**
   * @param {Error} err
   * @param {import("./middleware.types").AppRequest} req
   * @param {import("./middleware.types").AppResponse} res
   * @param {import("express").NextFunction} next
   */
  return function errorHandler(err, req, res, next) {
    if (res.headersSent) {
      return next(err);
    }

    const requestLogger = req.logger || res.locals.logger || logger;
    requestLogger.error({ err }, "unhandled request error");

    if (err instanceof ApiError) {
      return res.status(err.code).json(err.toJSON());
    }

    const internal = ApiError.internal();
    return res.status(internal.code).json(internal.toJSON());
  };
};
