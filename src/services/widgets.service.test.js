const Ajv = require("ajv");
const WidgetsService = require("./widgets.service");

describe("WidgetsService", () => {
  let service;
  let mockRepo;
  let ajv;

  beforeEach(() => {
    mockRepo = {
      findById: vi.fn(),
      list: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    };

    ajv = new Ajv({ allErrors: true });
    service = new WidgetsService({ widget: mockRepo }, ajv);
  });

  const mockCtx = {
    logger: {
      error: vi.fn(),
    },
    requestId: "test-request-id",
  };

  describe("get", () => {
    it("should return widget by id", async () => {
      const mockWidget = { id: 1, name: "Test Widget" };
      mockRepo.findById.mockResolvedValue(mockWidget);

      const result = await service.get(mockCtx, 1);

      expect(result).toEqual(mockWidget);
      expect(mockRepo.findById).toHaveBeenCalledWith(mockCtx, 1);
    });

    it("should throw not found if widget does not exist", async () => {
      mockRepo.findById.mockResolvedValue(null);

      await expect(service.get(mockCtx, 999)).rejects.toMatchObject({
        code: 404,
        title: "widget_not_found",
      });
    });
  });

  describe("list", () => {
    it("should list widgets with pagination", async () => {
      const mockResult = {
        data: [{ id: 1, name: "Widget 1" }],
        nextCursor: "abc123",
        hasMore: false,
      };
      mockRepo.list.mockResolvedValue(mockResult);

      const result = await service.list(mockCtx, { limit: 10 });

      expect(result).toEqual({
        data: mockResult.data,
        pagination: {
          nextCursor: "abc123",
          hasMore: false,
          limit: 10,
        },
      });
    });

    it("should use default limit of 20", async () => {
      mockRepo.list.mockResolvedValue({
        data: [],
        nextCursor: null,
        hasMore: false,
      });

      await service.list(mockCtx, {});

      expect(mockRepo.list).toHaveBeenCalledWith(mockCtx, {
        limit: 20,
        cursor: undefined,
      });
    });

    it("should validate limit range", async () => {
      await expect(service.list(mockCtx, { limit: 0 })).rejects.toMatchObject({
        code: 400,
        title: "validation_error",
      });

      await expect(service.list(mockCtx, { limit: 101 })).rejects.toMatchObject({
        code: 400,
        title: "validation_error",
      });
    });
  });

  describe("create", () => {
    it("should create widget with valid data", async () => {
      const input = {
        name: "New Widget",
        description: "Test",
        status: "active",
      };
      const mockWidget = { id: 1, ...input };
      mockRepo.create.mockResolvedValue({ widget: mockWidget, eventId: "evt-create-1" });

      const result = await service.create(mockCtx, input);

      expect(result).toEqual(mockWidget);
      expect(mockRepo.create).toHaveBeenCalledWith(mockCtx, input);
    });

    it("should require name", async () => {
      await expect(service.create(mockCtx, { description: "No name" })).rejects.toMatchObject({
        code: 400,
        title: "validation_error",
      });
    });

    it("should validate name length", async () => {
      await expect(service.create(mockCtx, { name: "" })).rejects.toMatchObject({
        code: 400,
        title: "validation_error",
      });

      await expect(service.create(mockCtx, { name: "a".repeat(121) })).rejects.toMatchObject({
        code: 400,
        title: "validation_error",
      });
    });

    it("should validate status enum", async () => {
      await expect(
        service.create(mockCtx, { name: "Widget", status: "invalid" })
      ).rejects.toMatchObject({
        code: 400,
        title: "validation_error",
      });
    });
  });

  describe("update", () => {
    it("should update widget with valid data", async () => {
      const input = { name: "Updated Widget" };
      const mockWidget = { id: 1, ...input };
      mockRepo.update.mockResolvedValue({ widget: mockWidget, eventId: "evt-update-1" });

      const result = await service.update(mockCtx, 1, input);

      expect(result).toEqual(mockWidget);
      expect(mockRepo.update).toHaveBeenCalledWith(mockCtx, {
        id: 1,
        data: input,
      });
    });

    it("should require at least one property", async () => {
      await expect(service.update(mockCtx, 1, {})).rejects.toMatchObject({
        code: 400,
        title: "validation_error",
      });
    });

    it("should throw not found if widget does not exist", async () => {
      mockRepo.update.mockResolvedValue(null);

      await expect(service.update(mockCtx, 999, { name: "Updated" })).rejects.toMatchObject({
        code: 404,
        title: "widget_not_found",
      });
    });
  });

  describe("delete", () => {
    it("should delete widget", async () => {
      const mockWidget = { id: 1, name: "To Delete" };
      mockRepo.delete.mockResolvedValue({ widget: mockWidget, eventId: "evt-delete-1" });

      await service.delete(mockCtx, 1);

      expect(mockRepo.delete).toHaveBeenCalledWith(mockCtx, 1);
    });

    it("should throw not found if widget does not exist", async () => {
      mockRepo.delete.mockResolvedValue(null);

      await expect(service.delete(mockCtx, 999)).rejects.toMatchObject({
        code: 404,
        title: "widget_not_found",
      });
    });
  });
});
