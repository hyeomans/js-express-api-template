# js-express-api-template

Production-minded Express.js API template (CommonJS) with OpenAPI routing, runtime validation, PostgreSQL persistence, and pg-boss workers.

## Project Status

Early-stage OSS project (`0.1.0-alpha`). APIs and internal module structure may evolve quickly.

## Features

- OpenAPI-first route registration via `openapi-backend`
- Runtime configuration validation with `ajv`, `ajv-formats`, `ajv-errors`
- Request-scoped structured logging with `pino`
- Knex + PostgreSQL data layer
- pg-boss queue with transactional enqueue support
- Worker process bootstrap for background processing
- Health and graceful shutdown with `@godaddy/terminus`
- ESLint + Prettier + Vitest

## Architecture

- API process (`src/index.js`): receives HTTP requests, validates input, writes domain data, enqueues jobs in transaction.
- Worker process (`src/workers/workers.js`): subscribes to queue(s) and processes async jobs.
- Queue bootstrap (`src/queue/queue.js`): initializes pg-boss, queue schema, queue options.

## Prerequisites

- Node.js 22+
- npm 10+
- Docker (optional, for local dependencies)

## Quick Start

1. Install dependencies:

```bash
npm ci
```

2. Create `.env`:

```bash
cp .env.example .env
```

3. Start local dependencies (Postgres + Mailhog):

```bash
make run-deps
```

4. Apply database migrations:

```bash
npm run db:migrate:latest
```

5. Start API and worker in separate terminals:

```bash
npm run dev
npm run dev:worker
```

## Environment Variables

See `.env.example` for defaults. Core groups:

- App: `NODE_ENV`, `LOG_LEVEL`
- Web: `WEB_HOST`, `WEB_PORT`, `WEB_AUTO_LOGGING`, health/shutdown timeouts
- Database: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- Queue: `PG_BOSS_ENABLED`, `PG_BOSS_SCHEMA`, `PG_BOSS_RETRY_LIMIT`, `PG_BOSS_RETRY_DELAY_SEC`

## Scripts

- `npm run dev`: start API with nodemon
- `npm run worker`: start worker process
- `npm run dev:worker`: start worker with nodemon
- `npm run check`: formatting + lint checks
- `npm run lint`: lint `src/**/*.js`
- `npm run format`: prettier check
- `npm run test`: run test suite
- `npm run test:coverage`: run tests with coverage

## Health Endpoints

- `GET /i/live`: liveness
- `GET /i/ready`: readiness (checks DB)
- `GET /i/health`: readiness alias

## Testing Strategy

- Unit/service/controller tests with Vitest.
- Repository integration tests with PostgreSQL Testcontainers.
- Required pre-PR checks:

```bash
npm run check
npm test
```

## Contributing

See `CONTRIBUTING.md` for setup, PR expectations, and local validation requirements.

## Security

See `SECURITY.md` for vulnerability reporting guidelines.

## Roadmap

- Add richer worker handler modularization.
- Expand OpenAPI examples and generated docs flow.
- Add release automation and changelog tooling.

## License

MIT (`LICENSE`).
