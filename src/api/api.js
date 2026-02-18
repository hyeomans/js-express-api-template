const express = require("express");
const http = require("http");

module.exports = () => {
  const expressApp = express();

  //TODO: Define middleware and routes.

  return http.createServer(expressApp);
};
