class ApiError extends Error {
  constructor(code, message, title) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.title = title;
  }

  static badRequest(message = "Bad request", title = "bad_request") {
    return new ApiError(400, message, title);
  }

  static unauthorized(message = "Unauthorized", title = "unauthorized") {
    return new ApiError(401, message, title);
  }

  static forbidden(message = "Forbidden", title = "forbidden") {
    return new ApiError(403, message, title);
  }

  static notFound(message = "Not found", title = "not_found") {
    return new ApiError(404, message, title);
  }

  static conflict(message = "Conflict", title = "conflict") {
    return new ApiError(409, message, title);
  }

  static internal(message = "Internal server error", title = "internal_error") {
    return new ApiError(500, message, title);
  }

  toJSON() {
    return {
      code: this.code,
      message: this.message,
      title: this.title,
    };
  }
}

module.exports = ApiError;
