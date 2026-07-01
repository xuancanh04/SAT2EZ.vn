# Build context: repository root (my-react-app/)

FROM node:20-bookworm-slim AS builder

WORKDIR /app

# Workspace root (frontend depends on file:..)
COPY package.json package-lock.json ./
COPY backend/package.json backend/package-lock.json ./backend/

WORKDIR /app/backend
RUN npm ci

COPY backend/ ./

RUN npm run build && npx prisma generate

# ─── Production image ──────────────────────────────────────────────────────────
FROM node:20-bookworm-slim AS runner

RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates wget \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app/backend

ENV NODE_ENV=production

COPY --from=builder /app/backend/package.json ./package.json
COPY --from=builder /app/backend/package-lock.json ./package-lock.json
COPY --from=builder /app/backend/dist ./dist
COPY --from=builder /app/backend/prisma ./prisma
COPY --from=builder /app/backend/scripts/docker-entrypoint.sh ./docker-entrypoint.sh

# Production deps + prisma/tsx for migrate & optional seed
RUN npm ci --omit=dev \
  && npm install prisma@6.19.3 tsx@4.22.4 --no-save \
  && chmod +x docker-entrypoint.sh

RUN mkdir -p /data

ENV DATABASE_URL=file:/data/prod.db

VOLUME ["/data"]

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3001/health || exit 1

ENTRYPOINT ["./docker-entrypoint.sh"]
CMD ["node", "dist/index.js"]
