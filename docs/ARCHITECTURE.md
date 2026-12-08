# RaaS Architecture Overview

## Architectural Style

RaaS is structured as a **monorepo** housing two independent deployable units:

1. **`backend/` (Modular Monolith)** — A single Rust binary powered by Tokio and Axum. Domain concerns are organized into cohesive modules (`config`, `routes`, and future `domain` / `storage` modules) rather than premature microservices.
2. **`frontend/` (SPA Console)** — A React + TypeScript + Vite single-page application communicating with the backend exclusively over REST/JSON.

## Design Principles

- **Strong Separation of Concerns**: The frontend never shares build tooling or runtime state with the Rust backend.
- **Typed Configuration**: Environment variables are parsed once at startup into strongly typed structs (`AppConfig`) with explicit validation and error reporting.
- **Structured Observability**: All backend lifecycle events and HTTP requests emit structured logs via `tracing`.
- **Fail-Fast Safety**: Rust's ownership model, exhaustive enums, and `Result`-based error handling prevent silent failures.

## Phase 1 Request Flow

```text
Client / Frontend ──(HTTP GET /health)──▶ Axum Router ──▶ Health Handler ──▶ 200 OK JSON
```

## Future Phases (Out of Scope for Phase 1)

- PostgreSQL persistence (`sqlx`) for custom endpoint definitions
- Redis for rate limiting and fast slug lookup caching
- API key issuance and authentication
- Telemetry and click/request analytics
