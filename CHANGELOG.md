# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0-alpha.1] - 2026-02-20

### Added

- Express API template with OpenAPI backend routing and AJV validation.
- Knex + PostgreSQL setup and repository test harness using Testcontainers.
- pino logging, request ID middleware, and Terminus health/shutdown hooks.
- pg-boss transactional enqueue pattern and worker process bootstrap.
- ESLint/Prettier tooling and husky pre-push checks.
