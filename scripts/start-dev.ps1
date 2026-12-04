# sikom-workshop — start-dev.ps1
# Starts Docker Postgres, runs migrations + seed, then starts backend + frontend.
# Works on Windows PowerShell.
$ErrorActionPreference = 'Stop'

$PROJECT_ROOT = (Split-Path -Parent $PSScriptRoot)

Write-Host "=== sikom-workshop start-dev ===" -ForegroundColor Cyan
Write-Host "Project root: $PROJECT_ROOT" -ForegroundColor Cyan

# ---- Preflight: check Docker ----
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
  Write-Host "❌ Docker Desktop is not installed." -ForegroundColor Red
  Write-Host "   Install Docker Desktop: https://www.docker.com/products/docker-desktop/" -ForegroundColor Red
  Write-Host "   Then re-run this script." -ForegroundColor Red
  exit 1
}

try {
  docker info >$null 2>&1
} catch {
  Write-Host "❌ Docker Desktop is not running." -ForegroundColor Red
  Write-Host "   Please open Docker Desktop from your Start menu." -ForegroundColor Red
  Write-Host "   Wait for the whale icon to stop spinning in the system tray." -ForegroundColor Red
  Write-Host "   Then re-run this script." -ForegroundColor Red
  exit 1
}

Write-Host "✓ Docker Desktop is available and running" -ForegroundColor Green

# ---- Start Postgres via docker compose ----
Write-Host "📦 Starting Postgres via docker compose..." -ForegroundColor Cyan
docker compose up -d

Write-Host "⏳ Waiting for Postgres to be ready..." -ForegroundColor Cyan
$ready = $false
for ($i = 1; $i -le 30; $i++) {
  try {
    $result = docker compose exec -T postgres pg_isready -U postgres 2>$null
    if ($LASTEXITCODE -eq 0) {
      Write-Host "✓ Postgres is ready" -ForegroundColor Green
      $ready = $true
      break
    }
  } catch {}
  if ($i -eq 30) {
    Write-Host "❌ Postgres did not become ready in time." -ForegroundColor Red
    exit 1
  }
  Start-Sleep -Seconds 1
}

# ---- Backend ----
$BACKEND_DIR = Join-Path $PROJECT_ROOT "backend"
Write-Host "📦 Installing backend dependencies..." -ForegroundColor Cyan
Push-Location $BACKEND_DIR
npm install
Pop-Location

Write-Host "🗄️  Running migrations..." -ForegroundColor Cyan
Push-Location $BACKEND_DIR
npm run migrate
Pop-Location

Write-Host "🌱 Seeding database..." -ForegroundColor Cyan
Push-Location $BACKEND_DIR
npm run seed
Pop-Location

Write-Host "🚀 Starting backend on http://localhost:4000..." -ForegroundColor Cyan
Push-Location $BACKEND_DIR
$backendProcess = Start-Process -FilePath "npm" -ArgumentList "run dev" -RedirectStandardOutput "$env:TEMP/sikom-backend.log" -RedirectStandardError "$env:TEMP/sikom-backend.log" -PassThru
Pop-Location
Write-Host "   backend PID: $($backendProcess.Id) (logs: $env:TEMP/sikom-backend.log)" -ForegroundColor Green

# ---- Frontend ----
$FRONTEND_DIR = Join-Path $PROJECT_ROOT "frontend"
Write-Host "📦 Installing frontend dependencies..." -ForegroundColor Cyan
Push-Location $FRONTEND_DIR
npm install
Pop-Location

Write-Host "🚀 Starting frontend on http://localhost:5173..." -ForegroundColor Cyan
Push-Location $FRONTEND_DIR
$frontendProcess = Start-Process -FilePath "npm" -ArgumentList "run dev" -RedirectStandardOutput "$env:TEMP/sikom-frontend.log" -RedirectStandardError "$env:TEMP/sikom-frontend.log" -PassThru
Pop-Location
Write-Host "   frontend PID: $($frontendProcess.Id) (logs: $env:TEMP/sikom-frontend.log)" -ForegroundColor Green

Write-Host ""
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "✅ sikom-workshop is running!" -ForegroundColor Green
Write-Host ""
Write-Host "   Backend:   http://localhost:4000   (health: http://localhost:4000/api/health)" -ForegroundColor Yellow
Write-Host "   Frontend:  http://localhost:5173" -ForegroundColor Yellow
Write-Host ""
Write-Host "   Test accounts:" -ForegroundColor Yellow
Write-Host "     Student: student1@student.example  / Password123!" -ForegroundColor Yellow
Write-Host "     Admin:   admin1@bcc.example        / Password123!" -ForegroundColor Yellow
Write-Host ""
Write-Host "   Logs:" -ForegroundColor Yellow
Write-Host "     Backend: $env:TEMP/sikom-backend.log" -ForegroundColor Yellow
Write-Host "     Frontend: $env:TEMP/sikom-frontend.log" -ForegroundColor Yellow
Write-Host ""
Write-Host "   To stop: Ctrl+C (or run 'Stop-Process -Id $($backendProcess.Id), $($frontendProcess.Id)')" -ForegroundColor Yellow
Write-Host "======================================================================" -ForegroundColor Cyan

# Wait for both processes
try {
  Wait-Process -Id $backendProcess.Id, $frontendProcess.Id
} catch {
  # Processes were stopped by Ctrl+C
}
