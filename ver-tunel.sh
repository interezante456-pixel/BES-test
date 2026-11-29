#!/bin/bash
echo "======================================================="
echo "       ENLACE PUBLICO DEL TUNEL (CLOUDFLARE)"
echo "======================================================="
echo ""

TUNNEL_URL=$(docker compose logs tunnel 2>&1 | grep -o 'https://[a-zA-Z0-9-]*\.trycloudflare\.com' | tail -n 1)

if [ -n "$TUNNEL_URL" ]; then
    echo "  Tu enlace publico activo es:"
    echo "  $TUNNEL_URL"
    echo ""
    echo "  (Accede desde cualquier dispositivo o navegador)"
else
    echo "No se encontro un enlace activo de trycloudflare.com."
    echo "Asegurate de que el tunel este corriendo con: docker compose up -d tunnel"
fi

echo ""
echo "======================================================="
