/**
 * @typedef {"trace"|"debug"|"info"|"warn"|"error"|"fatal"|"silent"} LogLevel
 * @typedef {{ host: string, port: number, autoLogging: boolean, healthCheckTimeoutMs: number, shutdownTimeoutMs: number }} WebConfig
 * @typedef {{ host: string, port: number, user: string, password: string, database: string }} DatabaseConfig
 * @typedef {{ env: string, isDev: boolean, isProd: boolean, isTest: boolean, logLevel: LogLevel, web: WebConfig, database: DatabaseConfig }} AppConfig
 */
module.exports = {};
