@echo off
setlocal enabledelayedexpansion
title Enlace de Acceso Remoto - ORACON BES

echo =======================================================
echo          ENLACE PUBLICO DEL TUNEL (CLOUDFLARE)
echo =======================================================
echo.
echo Buscando enlace publico en el contenedor del tunel...
echo.

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$raw = docker compose logs tunnel 2>&1; " ^
  "$logs = [string]($raw -join [Environment]::NewLine); " ^
  "if (![string]::IsNullOrWhiteSpace($logs)) { " ^
  "  $m = [regex]::Matches($logs, 'https://[a-zA-Z0-9-]+\.trycloudflare\.com'); " ^
  "  if ($m.Count -gt 0) { " ^
  "    $url = $m[$m.Count - 1].Value; " ^
  "    Write-Host '=======================================================' -ForegroundColor Green; " ^
  "    Write-Host '  Tu enlace publico activo es:' -ForegroundColor Yellow; " ^
  "    Write-Host ('  ' + $url) -ForegroundColor Cyan; " ^
  "    Write-Host '=======================================================' -ForegroundColor Green; " ^
  "    Set-Clipboard -Value $url -ErrorAction SilentlyContinue; " ^
  "    Write-Host '  (El enlace ha sido copiado al portapapeles)' -ForegroundColor Gray; " ^
  "  } else { " ^
  "    Write-Host '[INFO] No se encontro el enlace en los logs todavia.' -ForegroundColor Yellow; " ^
  "    Write-Host 'Asegurate de que los contenedores esten corriendo con:' -ForegroundColor Gray; " ^
  "    Write-Host '  docker compose up -d' -ForegroundColor White; " ^
  "  } " ^
  "} else { " ^
  "  Write-Host '[INFO] El contenedor del tunel aun no tiene logs.' -ForegroundColor Yellow; " ^
  "  Write-Host 'Inicia los contenedores con: docker compose up -d' -ForegroundColor Gray; " ^
  "}"

echo.
pause
