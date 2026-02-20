# Contributing

Thanks for contributing.

## Development Setup

1. Fork and clone the repository.
2. Install dependencies:

```bash
npm ci
```

3. Copy the environment file:

```bash
cp .env.example .env
```

4. Start dependencies:

```bash
make run-deps
```

5. Run API and worker in separate terminals:

```bash
npm run dev
npm run dev:worker
```

## Quality Checks

Run before opening a PR:

```bash
npm run check
npm test
```

## Pull Request Guidelines

- Keep PRs focused and small.
- Add or update tests for behavior changes.
- Update docs when contracts, commands, or workflows change.
- Ensure CI is green before requesting review.

## Commit Style

Conventional commits are recommended (`feat:`, `fix:`, `docs:`, `chore:`), but not required.

## Reporting Issues

Use GitHub Issues and include:

- expected behavior
- actual behavior
- steps to reproduce
- runtime details (Node version, OS, DB version)
