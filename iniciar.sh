#!/bin/bash
set -e

cd "$(dirname "$0")"

echo "======================================================="
echo "       ORACON BES - INICIO AUTOMATICO Y VERIFICACION"
echo "======================================================="

if ! docker info >/dev/null 2>&1; then
  echo "[ERROR] El demonio de Docker no esta en ejecucion."
  exit 1
fi

needs_reset=0
for c in oracon_test_postgres oracon_test_redis oracon_test_backend oracon_test_frontend oracon_test_nginx oracon_test_tunnel; do
  if docker inspect "$c" >/dev/null 2>&1; then
    nets=$(docker inspect "$c" --format '{{json .NetworkSettings.Networks}}' 2>/dev/null || echo "{}")
    if [ "$nets" = "{}" ] || ! echo "$nets" | grep -q "bes_test_net"; then
      needs_reset=1
    fi
  fi
done

if [ "$needs_reset" -eq 1 ]; then
  echo "[INFO] Reparando red bes_test_net sin afectar volumenes de base de datos..."
  docker compose down --remove-orphans
fi

docker compose up -d
docker compose ps

echo ""
echo "Panel local disponible en: http://localhost:8080"
./ver-tunel.sh
