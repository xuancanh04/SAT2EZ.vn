#!/bin/sh
set -e

cd /app/backend

echo "[deploy] Prisma generate..."
npx prisma generate

echo "[deploy] Applying database schema..."
npx prisma db push --skip-generate

if [ "$RUN_SEED" = "true" ]; then
  echo "[deploy] Seeding demo data..."
  npx tsx prisma/seed.ts
fi

echo "[deploy] Starting API..."
exec "$@"
