# RaaS — Rickroll as a Service

A production-minded developer platform for creating custom public API endpoints that serve a Rickroll experience.

Humorous premise, serious systems engineering. No AI, no LLMs, no chatbots.

## Vision

Developers routinely share mock APIs, webhook test URLs, and "urgent" diagnostic links with teammates. **RaaS** turns that tradition into a reliable, observable, low-latency REST platform:

- **Custom Public Endpoints**: Provision clean, programmable HTTP endpoints with configurable payloads, redirects, and Rickroll delivery modes.
- **Modular Monolith Backend**: Built in Rust with Axum, Tokio, Serde, and Tracing for predictable performance, type safety, and structured observability.
- **Developer-First Console**: A React + TypeScript + Tailwind CSS + Framer Motion web interface designed with a dark charcoal, electric purple, and acid-lime aesthetic.

## Technology Stack

- **Backend**: Rust, Axum, Tokio, Serde, Tracing
- **Frontend**: React, TypeScript (strict), Vite, Tailwind CSS, Framer Motion
- **Infrastructure**: Docker & Docker Compose (PostgreSQL and Redis planned for future phases)

## Repository Structure

```text
raas/
├── backend/          # Rust + Axum REST API (modular monolith)
├── frontend/         # React + TypeScript + Vite web console
├── infrastructure/   # Docker and local environment definitions
├── docs/             # Architecture and milestone progress logs
├── .env.example      # Environment variable template
├── .gitignore
├── CONTRIBUTING.md
└── README.md
```

## Phase 1 Scope (Foundation)

Phase 1 establishes the core monorepo, typed backend configuration, initial Axum HTTP server with `/health`, React + TypeScript + Tailwind application shell, and smoke tests. Authentication, database persistence, Redis caching, API keys, and the full Rickroll delivery engine are deferred to later phases.

## Documentation

- [Architecture Overview](docs/ARCHITECTURE.md)
- [Engineering Progress](docs/PROGRESS.md)
- [Contributing Guide](CONTRIBUTING.md)
