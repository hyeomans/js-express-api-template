# AGENTS.md

Guidance for coding agents working in this repository.

## Goals

- Keep the API template stable, explicit, and easy to extend.
- Prefer small, safe changes over broad refactors.
- Preserve CommonJS module style unless explicitly asked to migrate.

## Project Shape

- Runtime code lives under `src/`.
- Tooling and infra config mostly lives under `misc/`.
- OpenAPI definition lives at `misc/openapi.yml`.
- HTTP bootstrap is in `src/index.js` and `src/api/api.js`.

## Core Rules

- For configuration changes, always update these files together:
- `src/config/config.js` (env parsing/defaults)
- `src/config/config.schema.js` (AJV schema)
- `src/config/config.types.js` (JSDoc types)
- Keep runtime shape, AJV schema, and JSDoc types in sync.

## API Conventions

- `openapi-backend` is used for routing via `operationId`.
- Register handlers in `src/api/api.js` using names that match `misc/openapi.yml`.
- Keep health endpoint intent clear:
- `/i/live` must not depend on DB
- `/i/ready` and `/i/health` may depend on DB

## Middleware Conventions

- Request ID is managed in `src/api/middleware/reqId.js`.
- Per-request logger child with `request_id` is attached in `src/api/middleware/requestLogger.js`.
- Shared middleware types are defined in `src/api/middleware/middleware.types.js`.
- Prefer `req.logger` and `res.locals.reqId` in handlers/controllers.

## Database Conventions

- Knex config is in `src/db/knexfile.js`.
- DB initialization is singleton-style in `src/db/db.js`.
- Schema changes should go through Knex migrations in `src/db/migrations/`.
- Repositories enqueue pg-boss jobs directly inside the same transaction as domain writes.
- Use `eventId` as queue dedupe identity (`singletonKey`), and keep `requestId` for trace correlation.

## Queue and Worker Conventions

- Queue initialization is in `src/queue/queue.js`.
- Worker bootstrap is in `src/workers/workers.js`.
- Queue names are defined in `src/queue/queue.constants.js`.
- Worker handlers should log `request_id`, `event_id`, and `event_type` when available.

## Testing Conventions

- Test runner is Vitest (`globals: true`, Node environment).
- In CommonJS tests, do not `require("vitest")`; use globals (`describe`, `it`, `expect`, `vi`).
- Repository integration tests use a shared PostgreSQL Testcontainer for the whole test run.
- Shared repository test setup is in `src/repositories/repository.setup.test.js` and is wired via:
- `globalSetup` + `setupFiles` in `vitest.config.js`
- Repository tests should use migrations, not manual table creation in test hooks.

## Required Checks Before Finishing

Run:

```bash
npm run check
npm test
```

When touching runtime boot/health behavior, also run:

```bash
node src/index.js
```

## Style and Tooling

- ESLint config: `misc/eslint.config.cjs`
- Prettier config: `misc/prettier.config.json`
- Prettier ignore: `misc/prettier.ignore`
- Nodemon config: `misc/nodemon.json`

## Local Dependencies

Use docker compose in `misc/`:

```bash
make run-deps
make stop-deps
```

## Git Hooks

- Hooks are located in `misc/.husky`.
- `pre-push` runs lint/check logic; do not bypass unless explicitly instructed.

## Change Discipline

- Do not use destructive git commands.
- Do not revert unrelated local changes.
- If unexpected file changes appear outside scope, stop and ask.
