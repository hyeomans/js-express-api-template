/**
 * @typedef {"trace"|"debug"|"info"|"warn"|"error"|"fatal"|"silent"} LogLevel
 * @typedef {{ host: string, port: number, autoLogging: boolean, healthCheckTimeoutMs: number, shutdownTimeoutMs: number }} WebConfig
 * @typedef {{ env: string, isDev: boolean, isProd: boolean, isTest: boolean, logLevel: LogLevel, web: WebConfig }} AppConfig
 */
module.exports = {};
