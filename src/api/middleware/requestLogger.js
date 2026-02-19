/**
 * @param {import("pino").Logger} logger
 * @returns {import("express").RequestHandler}
 */
module.exports =
  (logger) =>
  /**
   * @param {import("./middleware.types").AppRequest} req
   * @param {import("./middleware.types").AppResponse} res
   * @param {import("express").NextFunction} next
   */
  (req, res, next) => {
    const requestId = res.locals.reqId;
    const child = logger.child({ request_id: requestId });
    req.logger = child;
    res.locals.logger = child;
    next();
  };
