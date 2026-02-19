const WidgetsController = require("./widgets.controller");
const ApiError = require("../ApiError");

describe("WidgetsController", () => {
  let controller;
  let mockService;
  let mockReq;
  let mockRes;

  beforeEach(() => {
    mockService = {
      get: vi.fn(),
      list: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

    controller = new WidgetsController({ widget: mockService });

    mockReq = {
      logger: {
        error: vi.fn(),
      },
    };

    mockRes = {
      locals: {
        reqId: "test-request-id",
      },
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
      send: vi.fn().mockReturnThis(),
    };
  });

  describe("list", () => {
    it("should return paginated widgets", async () => {
      const mockResult = {
        data: [{ id: 1, name: "Widget 1" }],
        pagination: { nextCursor: "abc123", hasMore: false, limit: 10 },
      };
      mockService.list.mockResolvedValue(mockResult);

      const mockContext = {
        request: { query: { limit: "10" } },
      };

      await controller.list(mockContext, mockReq, mockRes);

      expect(mockService.list).toHaveBeenCalledWith(
        { logger: mockReq.logger, requestId: "test-request-id" },
        { limit: 10, cursor: undefined }
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mockResult);
    });

    it("should handle service error", async () => {
      const error = ApiError.badRequest("Invalid cursor", "invalid_cursor");
      mockService.list.mockRejectedValue(error);

      const mockContext = {
        request: { query: {} },
      };

      await controller.list(mockContext, mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        code: 400,
        message: "Invalid cursor",
        title: "invalid_cursor",
      });
    });
  });

  describe("get", () => {
    it("should return widget by id", async () => {
      const mockWidget = { id: 1, name: "Test Widget" };
      mockService.get.mockResolvedValue(mockWidget);

      const mockContext = {
        request: { params: { widgetId: "1" } },
      };

      await controller.get(mockContext, mockReq, mockRes);

      expect(mockService.get).toHaveBeenCalledWith(
        { logger: mockReq.logger, requestId: "test-request-id" },
        1
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mockWidget);
    });

    it("should handle not found error", async () => {
      const error = ApiError.notFound("Widget not found", "widget_not_found");
      mockService.get.mockRejectedValue(error);

      const mockContext = {
        request: { params: { widgetId: "999" } },
      };

      await controller.get(mockContext, mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({
        code: 404,
        message: "Widget not found",
        title: "widget_not_found",
      });
    });
  });

  describe("create", () => {
    it("should create widget and return 201", async () => {
      const input = { name: "New Widget", description: "Test" };
      const mockWidget = { id: 1, ...input };
      mockService.create.mockResolvedValue(mockWidget);

      const mockContext = {
        request: { requestBody: input },
      };

      await controller.create(mockContext, mockReq, mockRes);

      expect(mockService.create).toHaveBeenCalledWith(
        { logger: mockReq.logger, requestId: "test-request-id" },
        input
      );
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith(mockWidget);
    });

    it("should handle validation error", async () => {
      const error = ApiError.badRequest("Name is required", "validation_error");
      mockService.create.mockRejectedValue(error);

      const mockContext = {
        request: { requestBody: {} },
      };

      await controller.create(mockContext, mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
    });
  });

  describe("update", () => {
    it("should update widget and return 200", async () => {
      const input = { name: "Updated Widget" };
      const mockWidget = { id: 1, ...input };
      mockService.update.mockResolvedValue(mockWidget);

      const mockContext = {
        request: { params: { widgetId: "1" }, requestBody: input },
      };

      await controller.update(mockContext, mockReq, mockRes);

      expect(mockService.update).toHaveBeenCalledWith(
        { logger: mockReq.logger, requestId: "test-request-id" },
        1,
        input
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(mockWidget);
    });
  });

  describe("delete", () => {
    it("should delete widget and return 204", async () => {
      mockService.delete.mockResolvedValue(undefined);

      const mockContext = {
        request: { params: { widgetId: "1" } },
      };

      await controller.delete(mockContext, mockReq, mockRes);

      expect(mockService.delete).toHaveBeenCalledWith(
        { logger: mockReq.logger, requestId: "test-request-id" },
        1
      );
      expect(mockRes.status).toHaveBeenCalledWith(204);
      expect(mockRes.send).toHaveBeenCalled();
    });

    it("should handle not found error", async () => {
      const error = ApiError.notFound("Widget not found", "widget_not_found");
      mockService.delete.mockRejectedValue(error);

      const mockContext = {
        request: { params: { widgetId: "999" } },
      };

      await controller.delete(mockContext, mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
    });
  });

  describe("_handleError", () => {
    it("should handle unknown errors as internal server error", async () => {
      const error = new Error("Unknown error");
      mockService.get.mockRejectedValue(error);

      const mockContext = {
        request: { params: { widgetId: "1" } },
      };

      await controller.get(mockContext, mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        code: 500,
        message: "Internal server error",
        title: "internal_error",
      });
    });
  });
});
