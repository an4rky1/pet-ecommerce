# SaaS Monorepo — AI Context

> Last updated: 2025-04-11

## Stack
- **Node.js** 22 LTS
- **NestJS** v11
- **pnpm** workspace monorepo (Nx)
- **TypeScript** ~5.9
- **Zod** v4 (env validation)
- **TypeORM** / **Drizzle** (dual-ORM abstraction)
- **ioredis** (Redis)
- **kafkajs** (Kafka)
- **@apollo/server** v5 + **@apollo/gateway** v2 (Federation)
- **@nestjs/microservices** (gRPC)

## Structure
```
apps/
  api-gateway/          # REST + GraphQL Gateway (port 3000)
  auth-service/         # Auth gRPC server (port 3001, gRPC 50051)
  user-service/         # User gRPC server (port 3002, gRPC 50052)
  web/                  # Next.js frontend (port 4200)

libs/
  core/                 # Infrastructure drivers (dynamic modules)
    config/             # Zod env validation + ConfigService
    grpc/               # GrpcModule.forClient() / .forServer()
    redis/              # RedisModule (ioredis)
    kafka/              # KafkaModule (kafkajs)
    http/               # HttpModule (axios)
    graphql/            # GraphQLFederationModule + GraphQLGatewayModule
    health/             # HealthModule (disk, memory, Redis, Kafka)
    database/           # DatabaseModule (TypeORM/Drizzle switch)
  shared/               # Pure TS: constants, interfaces, utils, events
  contracts/            # proto/, gql/, Zod DTOs
  modules/
    gateway/            # Controllers + gRPC clients (auth, user)
    auth/               # domain/application/presentation/infrastructure
    user/               # domain/application/presentation/infrastructure
```

## Config
Все константы в `libs/shared/src/lib/config.ts` (SCREAMING_CASE):
- `PORT`, `SERVICE`, `ENV`, `APP`, `GRPC`, `SUBGRAPH`

Каждый сервис импортирует из `@org/shared` + `ConfigModule` для валидации env.

## How to run
```bash
# 1. Infrastructure (Docker)
make infra-up

# 2. Services (separate terminals)
make gateway    # port 3000
make auth       # port 3001 + gRPC 50051
make user       # port 3002 + gRPC 50052
make web        # port 4200

# 3. Publish subgraphs to Apollo Studio
make publish-all

# 4. Health check
curl http://localhost:3000/health

# 5. Test endpoints
curl http://localhost:3000/api
curl http://localhost:3000/api/version
curl http://localhost:3000/api/users
```

## Env
`.env.development` в корне проекта. Ключевые переменные:
- `APOLLO_KEY`, `APOLLO_GRAPH_REF` — Apollo Studio managed federation
- `AUTH_DB_URL`, `USER_DB_URL` — PostgreSQL (опционально)
- `REDIS_URL`, `KAFKA_BROKERS` — инфраструктура

## Endpoints
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api` | GET | Gateway info |
| `/api/version` | GET | Version info |
| `/health` | GET | Full health (disk, memory, Redis, Kafka) |
| `/health/ready` | GET | Readiness probe |
| `/health/live` | GET | Liveness probe (memory) |
| `/api/auth/login` | POST | Login via gRPC → auth-service |
| `/api/auth/register` | POST | Register via gRPC → auth-service |
| `/api/users` | GET | List users via gRPC → user-service |
| `/api/users/:id` | GET/PUT/DELETE | User CRUD via gRPC |
| `/graphql` | POST/GET | Apollo Gateway (managed federation) |

## What works
- ✅ API Gateway (REST + health + correlation ID + CORS)
- ✅ gRPC client/server communication
- ✅ Redis + Kafka modules
- ✅ Auth domain (credentials, sessions, tokens, JWT, guards)
- ✅ User domain (user, profile, settings)
- ✅ TypeORM entities (not wired to repos yet)
- ✅ Kafka event publishing (mock)
- ✅ Docker Compose infrastructure
- ✅ Shared constants (`@org/shared`)
- ✅ Apollo Gateway (managed federation)

## What needs work
- ⏳ Real DB repos (TypeORM Repository injection)
- ⏳ Auth login: find user in DB, verify password, generate JWT
- ⏳ User CRUD through TypeORM repos
- ⏳ Unit tests for services
- ⏳ Integration/E2E tests
- ⏳ CI/CD pipeline (lint, test, build)
- ⏳ GraphQL subgraph resolution (Apollo Studio published)

## Key decisions
- Mock репозитории → сервисы возвращают моки пока не подключим БД
- `DB_URL` опционален — сервисы стартуют без БД
- GraphQL Gateway: managed federation через `APOLLO_KEY`
- Health checks: disk + memory + Redis + Kafka
- Correlation ID: пробрасывается через все сервисы

## Recent commits
```
168f118 fix: resolve StringValue error in jwt, update entities and user module
06784b0 fix: add missing packages, update Makefile for Rover, fix Apollo Gateway config
b5dbd39 refactor(gRPC): simplify clients with direct ClientGrpc injection, merge interfaces
9646df4 fix: resolve DI issues for health, gRPC, kafka, and add missing packages
bb6b858 chore: update all Apollo packages to latest versions
```
