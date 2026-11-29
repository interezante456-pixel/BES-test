# Arranque seguro y auto-reparable de ORACON BES en Windows
$ErrorActionPreference = 'Continue'
Set-Location $PSScriptRoot

Write-Host "=======================================================" -ForegroundColor Cyan
Write-Host "       ORACON BES - INICIO AUTOMATICO Y VERIFICACION" -ForegroundColor White
Write-Host "=======================================================" -ForegroundColor Cyan
Write-Host ""

function Test-DockerReady {
    $null = docker info 2>&1
    return ($LASTEXITCODE -eq 0)
}

# 1. Asegurar que Docker Desktop este en ejecucion
if (-not (Test-DockerReady)) {
    Write-Host "[1/4] Docker Engine no responde. Iniciando Docker Desktop..." -ForegroundColor Yellow
    $dockerExe = Join-Path $env:ProgramFiles "Docker\Docker\Docker Desktop.exe"
    if (Test-Path $dockerExe) {
        Start-Process -FilePath $dockerExe | Out-Null
    }
    $maxWait = 45
    $attempt = 0
    while (-not (Test-DockerReady) -and $attempt -lt $maxWait) {
        $attempt++
        Write-Host "  Esperando a Docker Desktop ($attempt/$maxWait)..." -ForegroundColor Gray
        Start-Sleep -Seconds 2
    }
    if (-not (Test-DockerReady)) {
        Write-Host "[ERROR] Docker Desktop no respondio a tiempo. Abrelo manualmente y vuelve a intentar." -ForegroundColor Red
        exit 1
    }
}
Write-Host "[1/4] Docker Engine listo." -ForegroundColor Green

# 2. Detectar contenedores detenidos o con red desacoplada tras suspension/reinicio
$expectedContainers = @(
    'oracon_test_postgres',
    'oracon_test_redis',
    'oracon_test_backend',
    'oracon_test_frontend',
    'oracon_test_nginx',
    'oracon_test_tunnel'
)

$needsNetworkReset = $false
$alreadyHealthy = $true

foreach ($c in $expectedContainers) {
    $running = docker inspect $c --format '{{.State.Running}}' 2>$null
    if ($LASTEXITCODE -ne 0 -or $running -ne 'true') {
        $alreadyHealthy = $false
        if ($LASTEXITCODE -eq 0) {
            # Contenedor existe pero esta detenido: verificar si perdio la red o salio con error
            $netJson = docker inspect $c --format '{{json .NetworkSettings.Networks}}' 2>$null
            $exitCode = docker inspect $c --format '{{.State.ExitCode}}' 2>$null
            if ($netJson -eq '{}' -or $netJson -notmatch 'bes_test_net' -or $exitCode -ne '0') {
                $needsNetworkReset = $true
            }
        }
        continue
    }

    $activeNets = docker inspect $c --format '{{json .NetworkSettings.Networks}}' 2>$null
    if ($activeNets -eq '{}' -or $activeNets -notmatch 'bes_test_net') {
        $needsNetworkReset = $true
        $alreadyHealthy = $false
    }
}

if ($needsNetworkReset) {
    Write-Host "[2/4] Se detecto red/contenedor desincronizado tras reinicio. Limpiando red sin borrar BD..." -ForegroundColor Yellow
    docker compose down --remove-orphans
} elseif ($alreadyHealthy) {
    Write-Host "[2/4] Todos los contenedores ya estan corriendo y conectados a bes_test_net." -ForegroundColor Green
} else {
    Write-Host "[2/4] Preparando red bes_test_net y contenedores..." -ForegroundColor Cyan
}

# 3. Levantar servicios con espera de healthchecks
if (-not $alreadyHealthy) {
    Write-Host "[3/4] Levantando contenedores de ORACON BES..." -ForegroundColor Cyan
    docker compose up -d
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ADVERTENCIA] Reintentando arranque limpio de red..." -ForegroundColor Yellow
        docker compose down --remove-orphans
        docker compose up -d
        if ($LASTEXITCODE -ne 0) {
            Write-Host "[ERROR] No se pudieron iniciar los contenedores." -ForegroundColor Red
            exit 1
        }
    }
} else {
    Write-Host "[3/4] Saltando recreacion: stack ya activo." -ForegroundColor Green
}

# 4. Verificar respuesta HTTP del backend via Nginx
Write-Host "[4/4] Verificando disponibilidad en http://localhost:8080/health ..." -ForegroundColor Cyan
$ok = $false
for ($i = 1; $i -le 25; $i++) {
    try {
        $resp = Invoke-WebRequest -Uri 'http://localhost:8080/health' -UseBasicParsing -TimeoutSec 3
        if ($resp.StatusCode -eq 200) {
            $ok = $true
            break
        }
    } catch {
        Start-Sleep -Seconds 2
    }
}

Write-Host ""
docker compose ps
Write-Host ""

if ($ok) {
    Write-Host "  Panel local listo: http://localhost:8080" -ForegroundColor Green
} else {
    Write-Host "  [AVISO] Nginx/Backend aun esta inicializando; revisa 'docker compose logs backend'." -ForegroundColor Yellow
}

# Esperar brevemente enlace del tunel si no se usa token fijo (max 18s)
for ($t = 1; $t -le 18; $t++) {
    $tLogs = (docker compose logs tunnel 2>&1) -join "`n"
    if ($tLogs -match 'https://[a-zA-Z0-9-]+\.trycloudflare\.com') { break }
    Start-Sleep -Seconds 1
}

Write-Host ""
& "$PSScriptRoot\ver-tunel.ps1"
