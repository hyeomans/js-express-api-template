# AGENTS.md

Guidance for coding agents working in this repository.

## Goals

- Keep the API template stable, explicit, and easy to extend.
- Prefer small, safe changes over broad refactors.
- Preserve CommonJS module style unless explicitly asked to migrate.

## Core Rules

- Keep runtime code under `src/`.
- Keep tool/config files under `misc/` when possible.
- For configuration changes, always update these files together:
- `src/config/config.js` (env parsing/defaults)
- `src/config/config.schema.js` (AJV schema)
- `src/config/config.types.js` (JSDoc types)
- Keep the runtime shape, schema, and types consistent.

## Required Checks Before Finishing

Run:

```bash
npm run check
```

When touching DB/bootstrap/health behavior, also run a quick runtime sanity check:

```bash
node src/index.js
```

## API and Lifecycle Conventions

- HTTP server is created in `src/api/api.js` and started in `src/index.js`.
- Terminus is configured in `src/terminus.js`.
- Keep health endpoint intent clear:
- `/i/live` should not depend on DB
- `/i/ready` and `/i/health` may depend on DB
- DB is initialized via `src/db/db.js` and should behave as a singleton.

## Logging

- Use Pino via `src/logger.js`.
- Prefer structured logs (`logger.info({ key }, "message")`).
- Avoid logging secrets or full credential objects.

## Style and Tooling

- ESLint config: `misc/eslint.config.cjs`
- Prettier config: `misc/prettier.config.json`
- Prettier ignore: `misc/prettier.ignore`
- Nodemon config: `misc/nodemon.json`

## Local Dependencies

Use docker compose file in `misc/`:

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
- If you see unexpected file changes outside your scope, stop and ask.
