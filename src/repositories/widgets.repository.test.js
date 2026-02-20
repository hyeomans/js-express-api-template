const WidgetsRepository = require("./widgets.repository");
const { WIDGET_EVENTS_QUEUE } = require("../queue/queue.constants");

const REPOSITORY_TEST_DB_GLOBAL = "__REPOSITORY_TEST_DB__";
const REPOSITORY_TEST_PGBOSS_GLOBAL = "__REPOSITORY_TEST_PGBOSS__";

describe("WidgetsRepository", () => {
  let db;
  let repo;
  let pgBoss;

  beforeAll(async () => {
    db = globalThis[REPOSITORY_TEST_DB_GLOBAL];
    if (!db) {
      throw new Error("Repository test database is not initialized");
    }
    pgBoss = globalThis[REPOSITORY_TEST_PGBOSS_GLOBAL];
    if (!pgBoss) {
      throw new Error("Repository test pg-boss is not initialized");
    }

    repo = new WidgetsRepository(db, pgBoss);
  });

  async function getQueuedJobsByEventId(eventId) {
    const { rows } = await db.raw(
      `
        SELECT id, name, data, singleton_key
        FROM pgboss.job
        WHERE singleton_key = ?
      `,
      [eventId]
    );
    return rows;
  }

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
      const [widget1] = await db("widgets").insert({ name: "Widget 1" }).returning("*");
      await db("widgets").insert([{ name: "Widget 2" }, { name: "Widget 3" }]);

      const cursor = Buffer.from(JSON.stringify({ id: widget1.id })).toString("base64");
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
    it("should create widget and enqueue create job", async () => {
      const data = {
        name: "New Widget",
        description: "Description",
        status: "active",
      };

      const result = await repo.create(mockCtx, data);

      expect(result.widget).toMatchObject({
        name: "New Widget",
        description: "Description",
        status: "active",
      });
      expect(result.eventId).toEqual(expect.any(String));

      const jobs = await getQueuedJobsByEventId(result.eventId);
      expect(jobs).toHaveLength(1);
      expect(jobs[0].name).toBe(WIDGET_EVENTS_QUEUE);
      expect(jobs[0].data.eventType).toBe("widget.v1.created");
      expect(jobs[0].data.requestId).toBe("test-request-id");
      expect(String(jobs[0].data.entityId)).toBe(String(result.widget.id));
    });

    it("should default status to active", async () => {
      const result = await repo.create(mockCtx, { name: "Widget" });

      expect(result.widget.status).toBe("active");
      expect(result.eventId).toEqual(expect.any(String));
    });

    it("should rollback widget insert when enqueue fails", async () => {
      const failingPgBoss = {
        send: vi.fn().mockRejectedValue(new Error("enqueue failed")),
      };
      const failingRepo = new WidgetsRepository(db, failingPgBoss);
      const widgetName = "Rollback Widget";

      await expect(
        failingRepo.create(mockCtx, {
          name: widgetName,
          description: "Should rollback",
        })
      ).rejects.toMatchObject({
        code: 500,
        title: "widget_create_error",
      });

      expect(failingPgBoss.send).toHaveBeenCalledTimes(1);
      const rows = await db("widgets").where({ name: widgetName });
      expect(rows).toHaveLength(0);
    });
  });

  describe("update", () => {
    it("should update widget and enqueue update job", async () => {
      const [widget] = await db("widgets").insert({ name: "Old Name" }).returning("*");

      const result = await repo.update(mockCtx, {
        id: widget.id,
        data: { name: "New Name" },
      });

      expect(result.widget.name).toBe("New Name");
      expect(result.eventId).toEqual(expect.any(String));

      const jobs = await getQueuedJobsByEventId(result.eventId);
      expect(jobs).toHaveLength(1);
      expect(jobs[0].name).toBe(WIDGET_EVENTS_QUEUE);
      expect(jobs[0].data.eventType).toBe("widget.v1.updated");
      expect(jobs[0].data.requestId).toBe("test-request-id");
      expect(String(jobs[0].data.entityId)).toBe(String(widget.id));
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
    it("should delete widget and enqueue delete job", async () => {
      const [widget] = await db("widgets").insert({ name: "To Delete" }).returning("*");

      const result = await repo.delete(mockCtx, widget.id);

      expect(result.widget.id).toBe(widget.id);
      expect(result.eventId).toEqual(expect.any(String));

      const widgets = await db("widgets").where({ id: widget.id });
      expect(widgets).toHaveLength(0);

      const jobs = await getQueuedJobsByEventId(result.eventId);
      expect(jobs).toHaveLength(1);
      expect(jobs[0].name).toBe(WIDGET_EVENTS_QUEUE);
      expect(jobs[0].data.eventType).toBe("widget.v1.deleted");
      expect(jobs[0].data.requestId).toBe("test-request-id");
      expect(String(jobs[0].data.entityId)).toBe(String(widget.id));
    });

    it("should return null if widget not found", async () => {
      const result = await repo.delete(mockCtx, 999);

      expect(result).toBeNull();
    });
  });
});
