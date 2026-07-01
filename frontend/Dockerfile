# Build context: repository root (my-react-app/)

FROM node:20-bookworm-slim AS builder

WORKDIR /app

COPY package.json package-lock.json ./
COPY frontend/package.json frontend/package-lock.json ./frontend/

WORKDIR /app/frontend
RUN npm ci

COPY frontend/ ./

ARG VITE_API_URL=/api
ARG VITE_APP_NAME=SAT2EZ
ARG VITE_DESMOS_API_KEY=
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_APP_NAME=$VITE_APP_NAME
ENV VITE_DESMOS_API_KEY=$VITE_DESMOS_API_KEY

RUN npm run build

# ─── Nginx ─────────────────────────────────────────────────────────────────────
FROM nginx:1.27-alpine AS runner

COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/frontend/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1/health || exit 1

CMD ["nginx", "-g", "daemon off;"]
