#!/usr/bin/env bash
#
# sikom-workshop — start-dev.sh
# Single cross-platform startup script.
# Detects OS via `uname` (Linux / macOS / Windows via Git Bash or WSL).
# Starts Docker Postgres, runs migrations + seed, then starts backend + frontend.
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OS_NAME="$(uname -s)"

case "$OS_NAME" in
  Linux*)     OS="linux" ;;
  Darwin*)    OS="macos" ;;
  CYGWIN*|MINGW*|MSYS*|Windows*) OS="windows" ;;
  *)          OS="unknown" ;;
esac

echo "=== sikom-workshop start-dev ==="
echo "Project root: $PROJECT_ROOT"
echo "Detected OS: $OS_NAME ($OS)"

# ---- Preflight: check Docker ----
if ! command -v docker >/dev/null 2>&1; then
  echo ""
  echo "❌ Docker CLI is not installed."
  echo "   Install Docker Desktop: https://www.docker.com/products/docker-desktop/"
  echo "   Then re-run this script."
  echo ""
  exit 1
fi

if ! docker info >/dev/null 2>&1; then
  echo ""
  echo "❌ Docker daemon is not running."
  case "$OS" in
    macos)
      echo "   Please open Docker Desktop from your Applications folder."
      echo "   Wait for the whale icon to stop spinning in the menu bar."
      ;;
    windows)
      echo "   Please open Docker Desktop from your Start menu."
      echo "   Wait for the whale icon to stop spinning in the system tray."
      ;;
    *)
      echo "   Please start Docker (e.g. 'sudo systemctl start docker' or open Docker Desktop)."
      ;;
  esac
  echo "   Then re-run this script."
  echo ""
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

# ---- Helper: run a command in a directory ----
run_in() {
  local dir="$1"
  shift
  (cd "$dir" && "$@")
}

# ---- Backend ----
BACKEND_DIR="$PROJECT_ROOT/backend"
echo "📦 Installing backend dependencies..."
run_in "$BACKEND_DIR" npm install

echo "🗄️  Running migrations..."
run_in "$BACKEND_DIR" npm run migrate

echo "🌱 Seeding database..."
run_in "$BACKEND_DIR" npm run seed

echo "🚀 Starting backend on http://localhost:4000..."
run_in "$BACKEND_DIR" npm run dev > /tmp/sikom-backend.log 2>&1 &
BACKEND_PID=$!
echo "   backend PID: $BACKEND_PID (logs: /tmp/sikom-backend.log)"

# ---- Frontend ----
FRONTEND_DIR="$PROJECT_ROOT/frontend"
echo "📦 Installing frontend dependencies..."
run_in "$FRONTEND_DIR" npm install

echo "🚀 Starting frontend on http://localhost:5173..."
run_in "$FRONTEND_DIR" npm run dev > /tmp/sikom-frontend.log 2>&1 &
FRONTEND_PID=$!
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
echo "     Frontend: /tmp/sikom-frontend.log"
echo ""
echo "   To stop: Ctrl+C (or run 'kill $BACKEND_PID $FRONTEND_PID')"
echo "======================================================================"

# Keep the script alive so logs are visible; Ctrl+C stops both
wait "$BACKEND_PID" "$FRONTEND_PID"
