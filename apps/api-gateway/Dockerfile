FROM node:22-alpine AS base
RUN corepack enable && corepack prepare pnpm@latest --activate

FROM base AS builder
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY nx.json ./
COPY tsconfig.base.json ./
COPY apps/api-gateway ./apps/api-gateway
COPY apps/auth-service ./apps/auth-service
COPY apps/user-service ./apps/user-service
COPY libs ./libs
RUN pnpm install --frozen-lockfile
RUN pnpm exec nx build api-gateway --configuration=production

FROM base AS runner
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/libs/contracts ./libs/contracts
COPY --from=builder /app/package.json ./package.json
COPY .env ./.env
EXPOSE 3000
CMD ["node", "dist/apps/api-gateway/main.js"]
