# SargCRM

SargCRM is a React/TypeScript application backed by Java 21, Spring Boot, and MySQL 8. The app uses Flyway for database migrations; Hibernate schema updates are disabled.

## Repository layout

- `frontend/` — Vite, React, TypeScript, and the browser application.
- `backend/` — Spring Boot REST API and Flyway migrations.
- `docs/` — local setup, API, database backup, and deployment documentation.
- `legacy/` — read-only reference material; do not copy old credentials or unsafe schema behavior.

## Development

See [docs/setup.md](docs/setup.md) for installing dependencies and configuring local environment variables. CI runs frontend checks and `mvn verify` against MySQL 8.

For provider-neutral release, backup, and recovery procedures, see [docs/operations.md](docs/operations.md).
