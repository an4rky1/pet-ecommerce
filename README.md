# SaaS Monorepo

Microservices SaaS platform built with NestJS, GraphQL Federation, gRPC, and CQRS pattern.

## Architecture

```
apps/
  api-gateway/          # REST + GraphQL Gateway (port 3000)
  auth-service/         # Auth gRPC server (port 3001, gRPC 50051)
  user-service/         # User gRPC server (port 3002, gRPC 50052)
  web/                  # Next.js frontend (port 4200)

libs/
  core/                 # Infrastructure drivers (Config, gRPC, Redis, Kafka, HTTP, GraphQL, Health, Database, CQRS)
  shared/               # Shared utilities (constants, config helpers)
  contracts/            # API contracts (gRPC proto, GraphQL schemas, Zod DTOs, Domain Events, Kafka Topics)
  modules/
    gateway/            # API Gateway controllers and gRPC clients
    auth/               # Auth domain (CQRS + DDD)
    user/               # User domain (CQRS + DDD)
```

### DDD + CQRS Structure

Each domain module follows Clean Architecture:

```
domain/
  entities/             # Domain models (interfaces)
  value-objects/        # Value objects
  ports/                # Repository interfaces (ports)

application/
  commands/             # CQRS commands
  queries/              # CQRS queries
  handlers/             # Command and query handlers
  services/             # Application services
  dtos/                 # Input validation (Zod)

infrastructure/
  entities/             # TypeORM entities
  repositories/         # Repository implementations (adapters)
  migrations/           # Database migrations
  guards/               # Auth guards
  mappers/              # Domain <-> Entity mappers

presentation/
  controllers/          # REST controllers
  grpc/                 # gRPC controllers
  resolvers/            # GraphQL resolvers
```

### Event Flow

```
Command → CommandBus → Handler → IEventPublisher.publish(DomainEvent) → KafkaEventPublisher → Kafka
```

Domain events are defined in `@org/contracts` with typed interfaces and Kafka topic mapping.

## Stack

- **Node.js** 22 LTS
- **NestJS** v11
- **TypeScript** ~5.9
- **TypeORM** + TypeORM migrations
- **Zod** (validation)
- **GraphQL** (Apollo Federation v2)
- **gRPC** (protobuf)
- **Kafka** (event streaming)
- **Redis** (caching, sessions)
- **PostgreSQL** 17
- **Next.js** 16 (React 19)
- **bcrypt** + JWT (auth)
- **pnpm** workspaces + **Nx**

## Quick Start

### 1. Start infrastructure

```bash
make infra-up
```

This starts PostgreSQL (auth + user), Redis, Kafka, Zookeeper, and Kafka UI.

### 2. Install dependencies

```bash
pnpm install
```

### 3. Start services

```bash
make gateway    # port 3000
make auth       # port 3001 + gRPC 50051
make user       # port 3002 + gRPC 50052
make web        # port 4200
```

### 4. Run database migrations

```bash
# Auth service
pnpm exec nx run auth-service:typeorm migration:run

# User service
pnpm exec nx run user-service:typeorm migration:run
```

### 5. Test endpoints

```bash
curl http://localhost:3000/api
curl http://localhost:3000/health
curl http://localhost:3000/graphql
```

## Development

### Run all tests

```bash
pnpm exec nx run-many --target=test --all
```

### Build all projects

```bash
make build-all
```

### Lint

```bash
pnpm exec nx run-many --target=lint --all
```

### Database shell

```bash
make db-auth-shell    # Auth DB
make db-user-shell    # User DB
make redis-cli        # Redis CLI
```

## Environment Variables

Copy `.env.example` to `.env.development` and configure:

- `APOLLO_KEY`, `APOLLO_GRAPH_REF` — Apollo Studio federation
- `AUTH_DB_URL`, `USER_DB_URL` — PostgreSQL connection strings
- `AUTH_JWT_SECRET` — JWT signing secret
- `REDIS_URL` — Redis connection
- `KAFKA_BROKERS` — Kafka brokers

## Project Structure

- **Domain layer** — Pure business logic, depends on nothing
- **Application layer** — Use cases via CQRS handlers
- **Infrastructure layer** — Adapters (TypeORM, Kafka, gRPC clients)
- **Presentation layer** — Controllers, resolvers (thin, delegate to CQRS buses)

## License

MIT
