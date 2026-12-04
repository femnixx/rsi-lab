#!/usr/bin/env bash
#
# sikom-workshop — start-dev-mac.sh
# Starts Docker Postgres, runs migrations + seed, then starts backend + frontend.
# Works on macOS (Apple Silicon and Intel).
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "=== sikom-workshop start-dev (macOS) ==="
echo "Project root: $PROJECT_ROOT"

# ---- Preflight: check Docker ----
if ! command -v docker >/dev/null 2>&1; then
  echo "❌ Docker Desktop is not installed."
  echo "   Install Docker Desktop: https://www.docker.com/products/docker-desktop/"
  echo "   Then re-run this script."
  exit 1
fi

if ! docker info >/dev/null 2>&1; then
  echo "❌ Docker Desktop is not running."
  echo "   Please open Docker Desktop from your Applications folder."
  echo "   Wait for the whale icon to stop spinning in the menu bar."
  echo "   Then re-run this script."
  exit 1
fi

echo "✓ Docker Desktop is available and running"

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
(cd "$BACKEND_DIR" && npm run migrate)

echo "🌱 Seeding database..."
(cd "$BACKEND_DIR" && npm run seed)

echo "🚀 Starting backend on http://localhost:4000..."
(cd "$BACKEND_DIR" && npm run dev > /tmp/sikom-backend.log 2>&1 &)
BACKEND_PID=$!
echo "   backend PID: $BACKEND_PID (logs: /tmp/sikom-backend.log)"

# ---- Frontend ----
FRONTEND_DIR="$PROJECT_ROOT/frontend"
echo "📦 Installing frontend dependencies..."
(cd "$FRONTEND_DIR" && npm install)

echo "🚀 Starting frontend on http://localhost:5173..."
(cd "$FRONTEND_DIR" && npm run dev > /tmp/sikom-frontend.log 2>&1 &)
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
