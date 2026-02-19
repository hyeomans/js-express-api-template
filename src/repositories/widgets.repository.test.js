const WidgetsRepository = require("./widgets.repository");

const REPOSITORY_TEST_DB_GLOBAL = "__REPOSITORY_TEST_DB__";

describe("WidgetsRepository", () => {
  let db;
  let repo;

  beforeAll(() => {
    db = globalThis[REPOSITORY_TEST_DB_GLOBAL];
    if (!db) {
      throw new Error("Repository test database is not initialized");
    }
    repo = new WidgetsRepository(db);
  });

  const mockCtx = {
    logger: {
      error: () => {},
    },
    requestId: "test-request-id",
  };

  describe("findById", () => {
    it("should return widget by id", async () => {
      const [widget] = await db("widgets")
        .insert({ name: "Test Widget", description: "Test" })
        .returning("*");

      const result = await repo.findById(mockCtx, widget.id);

      expect(result).toMatchObject({
        id: widget.id,
        name: "Test Widget",
        description: "Test",
        status: "active",
      });
    });

    it("should return null if not found", async () => {
      const result = await repo.findById(mockCtx, 999);

      expect(result).toBeNull();
    });
  });

  describe("list", () => {
    it("should list widgets with pagination", async () => {
      await db("widgets").insert([
        { name: "Widget 1" },
        { name: "Widget 2" },
        { name: "Widget 3" },
      ]);

      const result = await repo.list(mockCtx, { limit: 2 });

      expect(result.data).toHaveLength(2);
      expect(result.hasMore).toBe(true);
      expect(result.nextCursor).toBeDefined();
    });

    it("should handle cursor pagination", async () => {
      const [widget1] = await db("widgets")
        .insert({ name: "Widget 1" })
        .returning("*");
      await db("widgets").insert([{ name: "Widget 2" }, { name: "Widget 3" }]);

      const cursor = Buffer.from(JSON.stringify({ id: widget1.id })).toString(
        "base64",
      );
      const result = await repo.list(mockCtx, { limit: 10, cursor });

      expect(result.data).toHaveLength(2);
      expect(result.hasMore).toBe(false);
    });

    it("should return empty list when no widgets", async () => {
      const result = await repo.list(mockCtx, { limit: 10 });

      expect(result.data).toHaveLength(0);
      expect(result.hasMore).toBe(false);
      expect(result.nextCursor).toBeNull();
    });
  });

  describe("create", () => {
    it("should create widget and add outbox event", async () => {
      const data = {
        name: "New Widget",
        description: "Description",
        status: "active",
      };

      const result = await repo.create(mockCtx, data);

      expect(result).toMatchObject({
        name: "New Widget",
        description: "Description",
        status: "active",
      });

      const outboxEvents = await db("outbox").where({
        type: "widget.v1.created",
      });
      expect(outboxEvents).toHaveLength(1);
      expect(outboxEvents[0].request_id).toBe("test-request-id");
    });

    it("should default status to active", async () => {
      const result = await repo.create(mockCtx, { name: "Widget" });

      expect(result.status).toBe("active");
    });
  });

  describe("update", () => {
    it("should update widget and add outbox event", async () => {
      const [widget] = await db("widgets")
        .insert({ name: "Old Name" })
        .returning("*");

      const result = await repo.update(mockCtx, {
        id: widget.id,
        data: { name: "New Name" },
      });

      expect(result.name).toBe("New Name");

      const outboxEvents = await db("outbox").where({
        type: "widget.v1.updated",
      });
      expect(outboxEvents).toHaveLength(1);
    });

    it("should return null if widget not found", async () => {
      const result = await repo.update(mockCtx, {
        id: 999,
        data: { name: "New Name" },
      });

      expect(result).toBeNull();
    });
  });

  describe("delete", () => {
    it("should delete widget and add outbox event", async () => {
      const [widget] = await db("widgets")
        .insert({ name: "To Delete" })
        .returning("*");

      const result = await repo.delete(mockCtx, widget.id);

      expect(result.id).toBe(widget.id);

      const widgets = await db("widgets").where({ id: widget.id });
      expect(widgets).toHaveLength(0);

      const outboxEvents = await db("outbox").where({
        type: "widget.v1.deleted",
      });
      expect(outboxEvents).toHaveLength(1);
    });

    it("should return null if widget not found", async () => {
      const result = await repo.delete(mockCtx, 999);

      expect(result).toBeNull();
    });
  });
});
