# RaaS — Rickroll as a Service

A production-minded developer platform for creating custom public API endpoints that serve a Rickroll experience.

Humorous premise, serious systems engineering. No AI, no LLMs, no chatbots.

## Vision

Developers routinely share mock APIs, webhook test URLs, and "urgent" diagnostic links with teammates. **RaaS** turns that tradition into a reliable, observable, low-latency REST platform:

- **Custom Public Endpoints**: Provision clean, programmable HTTP endpoints with configurable payloads, redirects, and Rickroll delivery modes.
- **Modular Monolith Backend**: Built with Node.js 24, TypeScript, Fastify, Zod validation, and Prisma ORM (planned in Phase 2) for predictable performance, end-to-end type safety, and structured observability.
- **Developer-First Console**: A React + TypeScript + Tailwind CSS + Framer Motion web interface designed with a dark charcoal, electric purple, and acid-lime aesthetic.

## Technology Stack

- **Backend**: Node.js 24, TypeScript, Fastify, Zod validation, Prisma ORM (Phase 2+)
- **Frontend**: React, TypeScript (strict), Vite, Tailwind CSS, Framer Motion
- **Database**: PostgreSQL, Redis (Phase 2+)
- **Infrastructure**: Docker Compose, GitHub Actions, OpenAPI / Swagger (future phases)

## Repository Structure

```text
raas/
├── backend/          # Node.js 24 + TypeScript + Fastify REST API (modular monolith)
├── frontend/         # React + TypeScript + Vite web console
├── infrastructure/   # Docker Compose and local environment definitions
├── docs/             # Architecture and 69-milestone progress logs
├── .env.example      # Environment variable template
├── .gitignore
├── CONTRIBUTING.md
└── README.md
```

## Phase 1 Scope (Foundation)

Phase 1 establishes the core monorepo, Zod-validated backend configuration, initial Fastify HTTP server with `/health`, React + TypeScript + Tailwind application shell, and smoke tests. Authentication, PostgreSQL/Prisma persistence, Redis caching, API keys, OpenAPI/Swagger, and the full Rickroll delivery engine are deferred to later phases.

## Documentation

- [Architecture Overview](docs/ARCHITECTURE.md)
- [Engineering Progress](docs/PROGRESS.md)
- [Contributing Guide](CONTRIBUTING.md)
