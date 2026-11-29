#!/bin/sh
set -e

# Extraer host y puerto desde DATABASE_URL con fallback a postgres:5432
DB_TARGET=$(node -e "
  try {
    const u = new URL(process.env.DATABASE_URL || 'postgresql://postgres:postgres@postgres:5432/bes_db');
    console.log((u.hostname || 'postgres') + ':' + (u.port || '5432'));
  } catch {
    console.log('postgres:5432');
  }
")
DB_HOST=$(echo "$DB_TARGET" | cut -d: -f1)
DB_PORT=$(echo "$DB_TARGET" | cut -d: -f2)

RD_HOST="${REDIS_HOST:-redis}"
RD_PORT="${REDIS_PORT:-6379}"

wait_for_port() {
  host="$1"
  port="$2"
  label="$3"
  attempts=0
  max_attempts=30

  while [ "$attempts" -lt "$max_attempts" ]; do
    if node -e "
      const net = require('net');
      const s = net.createConnection({ host: '$host', port: Number('$port') });
      s.on('connect', () => { s.destroy(); process.exit(0); });
      s.on('error', () => process.exit(1));
      setTimeout(() => { s.destroy(); process.exit(1); }, 2000);
    " >/dev/null 2>&1; then
      echo "[entrypoint] $label ($host:$port) disponible."
      return 0
    fi
    attempts=$((attempts + 1))
    echo "[entrypoint] Esperando $label ($host:$port)... intento $attempts/$max_attempts"
    sleep 2
  done

  echo "[entrypoint] ERROR: $label ($host:$port) no respondio tras $((max_attempts * 2))s."
  return 1
}

wait_for_port "$DB_HOST" "$DB_PORT" "PostgreSQL"
wait_for_port "$RD_HOST" "$RD_PORT" "Redis"

migrate_attempt=1
while [ "$migrate_attempt" -le 3 ]; do
  echo "[entrypoint] Ejecutando prisma migrate deploy (intento $migrate_attempt/3)..."
  if ./node_modules/.bin/prisma migrate deploy; then
    break
  fi
  if [ "$migrate_attempt" -eq 3 ]; then
    echo "[entrypoint] ERROR: prisma migrate deploy fallo tras 3 intentos."
    exit 1
  fi
  migrate_attempt=$((migrate_attempt + 1))
  sleep 3
done

if [ -f dist/main.js ]; then
  exec node dist/main
else
  exec node dist/src/main
fi
