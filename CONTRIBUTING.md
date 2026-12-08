# Contributing to RaaS

RaaS (Rickroll as a Service) is a developer platform with a humorous premise and production-minded engineering standards.

## Prerequisites

- **Rust** (stable toolchain via `rustup`, with `rustfmt` and `clippy`)
- **Node.js** (v20+ recommended) and **npm**
- **Git**

## Repository Layout

- `backend/` — Rust + Axum modular monolith API server
- `frontend/` — React + TypeScript + Vite web application
- `infrastructure/` — Docker and local environment definitions
- `docs/` — Architecture notes and milestone progress logs

## Branch & Commit Discipline

- Work on feature branches (e.g., `feat/raas-foundation`).
- Never rewrite shared Git history or commit `.env` files, secrets, or build artifacts (`target/`, `node_modules/`, `dist/`).
- Use clear, scoped Conventional Commits (`feat:`, `chore:`, `docs:`, `test:`, `fix:`).

## Quality Checks

Before committing changes:

### Backend (`backend/`)
```bash
cargo fmt --check
cargo clippy --all-targets -- -D warnings
cargo test
```

### Frontend (`frontend/`)
```bash
npm run lint
npm run build
npm test
```
