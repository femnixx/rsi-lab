#!/usr/bin/env bash
#
# sikom-workshop — start-dev.sh
# Starts Docker Postgres, runs migrations + seed, then starts backend + frontend.
# Works on Linux.
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

# ---- Parse command line arguments ----
RESET=false
FORCE_STOP=false
while [[ $# -gt 0 ]]; do
  case $1 in
    --reset|-r)
      RESET=true
      shift
      ;;
    --force-stop|-f)
      FORCE_STOP=true
      shift
      ;;
    --help|-h)
      echo "Usage: $0 [options]"
      echo "Options:"
      echo "  --reset, -r       Full reset: stop containers, remove volumes, re-seed database"
      echo "  --force-stop, -f  Force stop any running instances before starting"
      echo "  --help, -h        Show this help"
      exit 0
      ;;
    *)
      echo "Unknown option: $1"
      echo "Use --help for usage"
      exit 1
      ;;
  esac
done

echo "=== sikom-workshop start-dev ==="
echo "Project root: $PROJECT_ROOT"

# ---- Preflight: check Docker ----
if ! command -v docker >/dev/null 2>&1; then
  echo "❌ Docker CLI is not installed."
  echo "   Install Docker Desktop: https://www.docker.com/products/docker-desktop/"
  echo "   Then re-run this script."
  exit 1
fi

if ! docker info >/dev/null 2>&1; then
  echo "❌ Docker daemon is not running."
  echo "   Please start Docker (e.g. 'sudo systemctl start docker' or open Docker Desktop)."
  echo "   Then re-run this script."
  exit 1
fi

echo "✓ Docker is available and running"

# ---- Handle existing processes ----
EXISTING_BACKEND_PID=$(pgrep -f "npm run dev" | head -1 || true)
EXISTING_FRONTEND_PID=$(pgrep -f "vite.*dev" | head -1 || true)

if [[ -n "$EXISTING_BACKEND_PID" || -n "$EXISTING_FRONTEND_PID" ]]; then
  if [[ "$FORCE_STOP" == true ]]; then
    echo "🛑 Stopping existing processes..."
    pkill -f "npm run dev" 2>/dev/null || true
    pkill -f "vite.*dev" 2>/dev/null || true
    sleep 1
  elif [[ "$RESET" == true ]]; then
    echo "🔄 Reset requested - stopping existing processes..."
    pkill -f "npm run dev" 2>/dev/null || true
    pkill -f "vite.*dev" 2>/dev/null || true
    sleep 1
  else
    echo "⚠️  Existing processes detected:"
    [[ -n "$EXISTING_BACKEND_PID" ]] && echo "  Backend PID: $EXISTING_BACKEND_PID"
    [[ -n "$EXISTING_FRONTEND_PID" ]] && echo "   Frontend PID: $EXISTING_FRONTEND_PID"
    echo ""
    echo "Use --force-stop (-f) to stop them and restart, or --reset (-r) for full reset."
    echo "Exiting."
    exit 1
  fi
fi

# ---- Handle full reset ----
if [[ "$RESET" == true ]]; then
  echo "🔄 Full reset requested..."
  echo "🛑 Stopping containers and removing volumes..."
  docker compose down -v
  echo "🗑️  Removing node_modules and build artifacts..."
  rm -rf backend/node_modules frontend/node_modules
  rm -rf backend/dist frontend/dist 2>/dev/null || true
  echo "🔄 Full reset complete. Starting fresh..."
  echo ""
fi

# ---- Preflight: check Docker ----
if ! command -v docker >/dev/null 2>&1; then
  echo "❌ Docker CLI is not installed."
  echo "   Install Docker Desktop: https://www.docker.com/products/docker-desktop/"
  echo "   Then re-run this script."
  exit 1
fi

if ! docker info >/dev/null 2>&1; then
  echo "❌ Docker daemon is not running."
  echo "   Please start Docker (e.g. 'sudo systemctl start docker' or open Docker Desktop)."
  echo "   Then re-run this script."
  exit 1
fi

echo "✓ Docker is available and running"

# ---- Start Postgres via docker compose ----
echo "📦 Starting Postgres via docker compose..."
docker compose up -d

echo "⏳ Waiting for Postgres to be ready..."
for i in {1..30}; do
  if docker compose exec -T postgres pg_isready -U postgres >/dev/null 2>&1; then
    echo "✓ Postgres is ready"
    break
  fi
  if [ "$i" -eq 30 ]; then
    echo "❌ Postgres did not become ready in time."
    exit 1
  fi
  sleep 1
done

# ---- Backend ----
BACKEND_DIR="$PROJECT_ROOT/backend"
echo "📦 Installing backend dependencies..."
(cd "$BACKEND_DIR" && npm install)

echo "🗄️  Running migrations..."
(cd "$PROJECT_ROOT" && npm run migrate)

echo "🌱 Seeding database..."
(cd "$PROJECT_ROOT" && npm run seed)

echo "🚀 Starting backend on http://localhost:4000..."
(cd "$BACKEND_DIR" && npm run dev > /tmp/sikom-backend.log 2>&1 &)
BACKEND_PID=$!
sleep 2
if ! kill -0 "$BACKEND_PID" 2>/dev/null; then
  echo "❌ Backend failed to start. Check logs:"
  cat /tmp/sikom-backend.log
  exit 1
fi
echo "   backend PID: $BACKEND_PID (logs: /tmp/sikom-backend.log)"

# ---- Frontend ----
FRONTEND_DIR="$PROJECT_ROOT/frontend"
echo "📦 Installing frontend dependencies..."
(cd "$FRONTEND_DIR" && npm install)

echo "🚀 Starting frontend on http://localhost:5173..."
(cd "$FRONTEND_DIR" && npm run dev > /tmp/sikom-frontend.log 2>&1 &)
FRONTEND_PID=$!
sleep 2
if ! kill -0 "$FRONTEND_PID" 2>/dev/null; then
  echo "❌ Frontend failed to start. Check logs:"
  cat /tmp/sikom-frontend.log
  exit 1
fi
echo "   frontend PID: $FRONTEND_PID (logs: /tmp/sikom-frontend.log)"

echo ""
echo "======================================================================"
echo "✅ sikom-workshop is running!"
echo ""
echo "   Backend:   http://localhost:4000   (health: http://localhost:4000/api/health)"
echo "   Frontend:  http://localhost:5173"
echo ""
echo "   Test accounts:"
echo "     Student: student1@student.example  / Password123!"
echo "     Admin:   admin1@bcc.example        / Password123!"
echo ""
echo "   Logs:"
echo "     Backend: /tmp/sikom-backend.log"
echo "   Frontend: /tmp/sikom-frontend.log"
echo ""
echo "   To stop: Ctrl+C (or run 'kill $BACKEND_PID $FRONTEND_PID')"
echo "======================================================================"

# Keep the script alive so logs are visible; Ctrl+C stops both
wait "$BACKEND_PID" "$FRONTEND_PID"
