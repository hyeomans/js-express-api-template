/**
 * @typedef {import("pino").Logger} AppLogger
 * @typedef {{
 *   reqId: string,
 *   isDev: boolean,
 *   isProduction: boolean,
 *   logger: AppLogger
 * }} MiddlewareLocals
 * @typedef {import("express").Request & { logger: AppLogger }} AppRequest
 * @typedef {import("express").Response & { locals: MiddlewareLocals }} AppResponse
 */
module.exports = {};
