.PHONY: help infra up down logs clean db-shell redis-cli tunnel-auth tunnel-user tunnel-web tunnel-stop

## Infrastructure
infra-up:
	docker compose up -d

infra-down:
	docker compose down

infra-logs:
	docker compose logs -f

infra-clean:
	docker compose down -v

## Tunnels (cloudflared)
tunnel-auth:
	@echo "Starting auth-service tunnel..."
	nohup cloudflared tunnel --url http://localhost:3001 > /tmp/tunnel-auth.log 2>&1 &

tunnel-user:
	@echo "Starting user-service tunnel..."
	nohup cloudflared tunnel --url http://localhost:3002 > /tmp/tunnel-user.log 2>&1 &

tunnel-web:
	@echo "Starting web tunnel..."
	nohup cloudflared tunnel --url http://localhost:3000 > /tmp/tunnel-web.log 2>&1 &

tunnel-all: tunnel-auth tunnel-user tunnel-web

tunnel-stop:
	pkill -f cloudflared || true
	@echo "All tunnels stopped"

## Services
gateway:
	pnpm exec nx serve api-gateway

auth:
	pnpm exec nx serve auth-service

user:
	pnpm exec nx serve user-service

notification:
	pnpm exec nx serve notification-service

web:
	cd apps/web && pnpm dev

## Code Generation
generate:
	pnpm generate

generate-proto:
	pnpm generate:proto

generate-graphql:
	pnpm generate:graphql

## Dev Tools
db-auth-shell:
	docker exec -it saas-pg-user psql -U postgres -d auth_db

db-user-shell:
	docker exec -it saas-pg-user psql -U postgres -d user_db

db-notification-shell:
	docker exec -it saas-pg-notification psql -U postgres -d notification_db

redis-cli:
	docker exec -it saas-redis redis-cli

kafka-topics:
	docker exec -it saas-kafka kafka-topics --bootstrap-server localhost:9092 --list

## Build
build-all:
	pnpm exec nx run-many --target=build --all

## Help
help:
	@echo "Available commands:"
	@echo "  make infra-up       - Start all infrastructure (Postgres, Redis, Kafka)"
	@echo "  make infra-down     - Stop all infrastructure"
	@echo "  make infra-logs     - Tail infrastructure logs"
	@echo "  make infra-clean    - Stop and remove all containers + volumes"
	@echo ""
	@echo "  make gateway        - Start API Gateway dev server"
	@echo "  make auth           - Start Auth Service dev server"
	@echo "  make user           - Start User Service dev server"
	@echo "  make notification   - Start Notification Service dev server"
	@echo "  make web            - Start Next.js web dev server"
	@echo ""
	@echo "  make tunnel-auth    - Start cloudflared tunnel for auth-service"
	@echo "  make tunnel-user    - Start cloudflared tunnel for user-service"
	@echo "  make tunnel-web    - Start cloudflared tunnel for web"
	@echo "  make tunnel-all     - Start all tunnels"
	@echo "  make tunnel-stop   - Stop all tunnels"
	@echo ""
	@echo "  make db-auth-shell  - Open psql shell to auth_db"
	@echo "  make db-user-shell  - Open psql shell to user_db"
	@echo "  make db-notification-shell - Open psql shell to notification_db"
	@echo "  make redis-cli      - Open redis-cli"
	@echo "  make kafka-topics   - List Kafka topics"
	@echo "  make build-all      - Build all projects"

## Apollo Subgraph Publishing
publish-auth:
	APOLLO_KEY=service:api-saas:yWodfV9TSDIgMyMIXC5OQg \
		rover subgraph publish api-saas@current \
		--schema libs/contracts/gql/auth.graphql \
		--name auth \
		--routing-url http://localhost:3001/graphql \
		--allow-invalid-routing-url

publish-user:
	APOLLO_KEY=service:api-saas:yWodfV9TSDIgMyMIXC5OQg \
		rover subgraph publish api-saas@current \
		--schema libs/contracts/gql/user.graphql \
		--name user \
		--routing-url http://localhost:3002/graphql \
		--allow-invalid-routing-url

publish-all: publish-auth publish-user
