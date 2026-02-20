# js-express-api-template

Production-minded Express.js API template (CommonJS) with:

- AJV-based runtime config validation
- Pino logging
- Knex + PostgreSQL
- pg-boss queue + worker
- Terminus health checks and graceful shutdown
- ESLint + Prettier

## Prerequisites

- Node.js 22+
- npm 10+
- Docker (optional, for local dependencies)

## Quick Start

1. Install dependencies:

```bash
npm install
```

2. Create `.env` (example):

```dotenv
NODE_ENV=development
LOG_LEVEL=info

WEB_HOST=0.0.0.0
WEB_PORT=4343
WEB_AUTO_LOGGING=true
WEB_HEALTH_CHECK_TIMEOUT_MS=1000
WEB_SHUTDOWN_TIMEOUT_MS=10000

DB_HOST=localhost
DB_PORT=5442
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=js-starter-template-db

PG_BOSS_ENABLED=true
PG_BOSS_SCHEMA=pgboss
PG_BOSS_RETRY_LIMIT=10
PG_BOSS_RETRY_DELAY_SEC=5
```

3. Start local infra (Postgres/Mailhog):

```bash
make run-deps
```

Or:

```bash
docker compose -f misc/docker-compose.yml up -d
```

4. Start the API in dev mode:

```bash
npm run dev
```

5. Start the worker in a separate terminal:

```bash
npm run dev:worker
```

## Available Scripts

- `npm run dev`: start with nodemon
- `npm run worker`: start worker process
- `npm run dev:worker`: start worker with nodemon
- `npm run check`: run formatter check + lint
- `npm run lint`: run ESLint on `src/`
- `npm run lint:fix`: run ESLint with `--fix`
- `npm run format`: run Prettier check on `src/`
- `npm run format:write`: apply Prettier formatting
- `npm run prepare`: set git hooks path to `misc/.husky`

## Health Endpoints

- `GET /i/live`: liveness
- `GET /i/ready`: readiness (checks DB)
- `GET /i/health`: readiness alias

## Project Structure

- `src/index.js`: app bootstrap
- `src/workers/workers.js`: queue worker bootstrap
- `src/api/`: HTTP server setup
- `src/config/`: env parsing + AJV schema + JSDoc types
- `src/db/`: Knex config and db initialization
- `src/logger.js`: Pino logger factory
- `src/queue/`: pg-boss queue init/constants
- `src/terminus.js`: graceful shutdown + health checks
- `misc/`: nodemon/eslint/prettier/docker-compose/husky config

## Notes

- Config is validated at startup using AJV.
- Invalid or missing critical env values fail fast.
- Graceful shutdown closes DB connections via Terminus `onSignal`.
