# Infrastructure & Docker

Local development services for RaaS Phase 2+ (PostgreSQL 17 and Redis 7).

## Usage

Start PostgreSQL and Redis in the background:

```bash
docker compose -f infrastructure/docker/docker-compose.yml up -d
```

Check service health status:

```bash
docker compose -f infrastructure/docker/docker-compose.yml ps
```

View logs:

```bash
docker compose -f infrastructure/docker/docker-compose.yml logs -f
```

Stop services (preserving volumes):

```bash
docker compose -f infrastructure/docker/docker-compose.yml down
```

Stop services and wipe local data volumes:

```bash
docker compose -f infrastructure/docker/docker-compose.yml down -v
```

## Configuration

Defaults match `.env.example` (`raas` user/database on `localhost:5432`, Redis on `localhost:6379`). Override `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `POSTGRES_PORT`, or `REDIS_PORT` via your root `.env` or shell environment.
