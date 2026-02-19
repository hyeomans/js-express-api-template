/**
 *
 * @param {import("../../config/config.types").AppConfig} config
 * @returns {import("express").RequestHandler}
 */
const addEnv =
  (config) =>
  /**
   * @param {import("./middleware.types").AppRequest} req
   * @param {import("./middleware.types").AppResponse} res
   * @param {import("express").NextFunction} next
   */
  (req, res, next) => {
    res.locals.isDev = config.isDev;
    res.locals.isProduction = config.isProd;
    next();
  };

module.exports = addEnv;
