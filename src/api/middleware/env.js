/**
 *
 * @param {import("../../config/config.types").AppConfig} config
 * @returns
 */
const addEnv = (config) => (req, res, next) => {
  res.locals.isDev = config.isDev;
  res.locals.isProduction = config.isProd;
  next();
};

module.exports = addEnv;
