@echo off
:: sikom-workshop — start-dev.bat
:: Starts Docker Postgres, runs migrations + seed, then starts backend + frontend.
:: Works on Windows Command Prompt.

setlocal enabledelayedexpansion

echo ================================================================
echo sikom-workshop start-dev (Windows CMD)
echo ================================================================

:: ---- Preflight: check Docker ----
where docker >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo.
    echo ^❌ Docker Desktop is not installed.
    echo    Install Docker Desktop: https://www.docker.com/products/docker-desktop/
    echo    Then re-run this script.
    echo.
    pause
    exit /b 1
)

docker info >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo.
    echo ^❌ Docker Desktop is not running.
    echo    Please open Docker Desktop from your Start menu.
    echo    Wait for the whale icon to stop spinning in the system tray.
    echo    Then re-run this script.
    echo.
    pause
    exit /b 1
)

echo ✓ Docker Desktop is available and running

:: ---- Start Postgres via docker compose ----
echo 📦 Starting Postgres via docker compose...
docker compose up -d

echo ⏳ Waiting for Postgres to be ready...
set /a attempts=0
:wait_loop
docker compose exec -T postgres pg_isready -U postgres >nul 2>&1
if %ERRORLEVEL% equ 0 (
    echo ✓ Postgres is ready
    goto :continue_setup
)
set /a attempts+=1
if %attempts% geq 30 (
    echo ^❌ Postgres did not become ready in time.
    exit /b 1
)
timeout /t 1 >nul
goto :wait_loop

:continue_setup

:: ---- Backend ----
set BACKEND_DIR=%~dp0..\backend
echo 📦 Installing backend dependencies...
cd /d "%BACKEND_DIR%"
npm install

echo 🗄️  Running migrations...
npm run migrate

echo 🌱 Seeding database...
npm run seed

echo 🚀 Starting backend on http://localhost:4000...
start "sikom-backend" cmd /c "cd /d "%BACKEND_DIR%" && npm run dev > %TEMP%\sikom-backend.log 2>&1"

:: ---- Frontend ----
set FRONTEND_DIR=%~dp0..\frontend
echo 📦 Installing frontend dependencies...
cd /d "%FRONTEND_DIR%"
npm install

echo 🚀 Starting frontend on http://localhost:5173...
start "sikom-frontend" cmd /c "cd /d "%FRONTEND_DIR%" && npm run dev > %TEMP%\sikom-frontend.log 2>&1"

echo.
echo ================================================================
echo ^✅ sikom-workshop is running!
echo ================================================================
echo    Backend:   http://localhost:4000   (health: http://localhost:4000/api/health)
echo    Frontend:  http://localhost:5173
echo.
echo    Test accounts:
echo        Student: student1@student.example  / Password123!
echo        Admin:   admin1@bcc.example        / Password123!
echo.
echo    Logs:
echo        Backend: %TEMP%\sikom-backend.log
echo        Frontend: %TEMP%\sikom-frontend.log
echo.
echo    To stop: Close the backend and frontend command windows.
echo ================================================================
