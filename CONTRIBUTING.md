# Contributing to RaaS

RaaS (Rickroll as a Service) is a developer platform with a humorous premise and production-minded engineering standards.

## Prerequisites

- **Node.js** (v24+ required) and **npm**
- **Git**
- **Docker & Docker Compose** (optional in Phase 1; required for PostgreSQL and Redis in Phase 2+)

## Repository Layout

- `backend/` — Node.js 24 + TypeScript + Fastify modular monolith API server
- `frontend/` — React + TypeScript + Vite web application
- `infrastructure/` — Docker Compose and local environment definitions
- `docs/` — Architecture notes and 69-milestone progress logs

## Branch & Commit Discipline

- Work on feature branches (e.g., `feat/raas-foundation`).
- Never rewrite shared Git history or commit `.env` files, secrets, or build artifacts (`node_modules/`, `dist/`).
- Use clear, scoped Conventional Commits (`feat:`, `chore:`, `docs:`, `test:`, `fix:`).

## Quality Checks

Before committing changes:

### Backend (`backend/`)
```bash
npm run typecheck
npm run lint
npm run build
npm test
```

### Local Database Seed (`backend/`)
```bash
# Seed local development user and sample Rickroll endpoints (idempotent, blocked in production)
npm run db:seed

# Inspect seeded records in Prisma Studio
npx prisma studio
```

### Frontend (`frontend/`)
```bash
npm run lint
npm run build
npm test
```
