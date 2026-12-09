# RaaS Architecture Overview

## Architectural Style

RaaS is structured as a **monorepo** housing two independent deployable units:

1. **`backend/` (Modular Monolith)** — A Node.js 24 + TypeScript application powered by Fastify. Domain concerns are organized into cohesive modules (`config`, `routes`, and future `domain` / `services` / `prisma` modules) rather than premature microservices.
2. **`frontend/` (SPA Console)** — A React + TypeScript + Vite single-page application communicating with the backend exclusively over REST/JSON.

## Design Principles

- **Strong Separation of Concerns**: The frontend never shares runtime state with the Fastify backend; both enforce strict TypeScript compilation independently.
- **Typed Configuration**: Environment variables are parsed and validated once at startup using Zod schemas (`AppConfig`) rather than scattered `process.env` reads.
- **Structured Observability**: Fastify's built-in Pino logger emits structured JSON/lifecycle logs for server boot, requests, and errors.
- **Schema-Driven Validation**: Request payloads, query parameters, and environment configuration are validated via Zod.

## Phase 1 Request Flow

```text
Client / Frontend ──(HTTP GET /health)──▶ Fastify Router ──▶ Health Handler ──▶ 200 OK JSON
```

## Future Phases (Out of Scope for Phase 1)

- **PostgreSQL + Prisma ORM** for persistent users, API keys, and custom endpoint definitions
- **Redis** for rate limiting and fast slug lookup caching
- **Authentication & API Keys** for managing developer access
- **OpenAPI / Swagger** documentation generation from Fastify + Zod schemas
- **Docker Compose & GitHub Actions** for containerized local development and CI pipelines
