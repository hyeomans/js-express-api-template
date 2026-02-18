module.exports = (req, res, next) => {
  const requestId = req.headers["x-request-id"];
  if (!requestId) {
    return res.status(400).json({
      code: 400,
      message: "x-request-id is required",
      title: "x-request-id is required",
    });
  }
  res.locals.reqId = requestId;
  res.setHeader("x-request-id", requestId);
  next();
};
