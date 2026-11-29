# Script PowerShell para obtener el enlace del túnel de Cloudflare
Write-Host "=======================================================" -ForegroundColor Cyan
Write-Host "       ENLACE PUBLICO DEL TUNEL (CLOUDFLARE)" -ForegroundColor White
Write-Host "=======================================================" -ForegroundColor Cyan
Write-Host ""

$rawLogs = docker compose logs tunnel 2>&1
$logs = [string]($rawLogs -join "`n")

if (![string]::IsNullOrWhiteSpace($logs)) {
    $matches = [regex]::Matches($logs, 'https://[a-zA-Z0-9-]+\.trycloudflare\.com')
    if ($matches.Count -gt 0) {
        $tunnelUrl = $matches[$matches.Count - 1].Value
        Write-Host "  Tu enlace publico activo es:" -ForegroundColor Yellow
        Write-Host "  $tunnelUrl" -ForegroundColor Green
        Write-Host ""
        Set-Clipboard -Value $tunnelUrl -ErrorAction SilentlyContinue
        Write-Host "  (Enlace copiado automaticamente al portapapeles)" -ForegroundColor Gray
    } else {
        Write-Host "No se encontro un enlace activo de trycloudflare.com en los logs todavia." -ForegroundColor Yellow
        Write-Host "Asegurate de que el tunel este corriendo con: docker compose up -d tunnel" -ForegroundColor Gray
    }
} else {
    Write-Host "El contenedor 'tunnel' aun no ha generado registros." -ForegroundColor Yellow
    Write-Host "Inicia el sistema ejecutando: docker compose up -d" -ForegroundColor Gray
}

Write-Host ""
Write-Host "=======================================================" -ForegroundColor Cyan
