@echo off
setlocal enabledelayedexpansion
title Carnomics — Launcher
color 0A

echo.
echo  ===================================================
echo     CARNOMICS FULL-STACK LAUNCHER
echo  ===================================================
echo.

:: Check Node.js
node --version >nul 2>&1
if errorlevel 1 (
    color 0C
    echo  [ERROR] Node.js is NOT installed!
    echo.
    echo  Please run INSTALL_NODE.bat first, or go to:
    echo    https://nodejs.org  ^(LTS version^)
    echo.
    pause
    start "" "https://nodejs.org/en/download"
    exit /b 1
)
for /f "tokens=*" %%i in ('node --version') do set NODE_VER=%%i
echo  [OK] Node.js %NODE_VER%

:: Check .env
if not exist "backend\.env" (
    color 0E
    echo  [WARNING] backend\.env not found!
    echo  Please create backend\.env with your MongoDB Atlas URI.
    echo  See backend\.env.example for the format.
    echo.
    pause
    exit /b 1
)
echo  [OK] .env found

:: Install backend deps
if not exist "backend\node_modules\" (
    echo  [Installing] Backend packages...
    cd backend && npm install && cd ..
    echo  [OK] Backend ready
) else (
    echo  [OK] Backend packages already installed
)

echo.
echo  ===================================================
echo   Starting:  Backend  ^>  http://localhost:5000
echo              Frontend ^>  http://localhost:8080
echo  ===================================================
echo.

:: Open browser after 3 seconds
start "" /b cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:8080"

:: Start backend
start "Carnomics BACKEND" cmd /k "cd backend && npx nodemon server.js"

:: Start frontend
timeout /t 2 /nobreak >nul
start "Carnomics FRONTEND" cmd /k "npx live-server frontend --port=8080 --no-browser"

echo  Both servers running in their own windows.
echo  Close those windows to stop the servers.
echo.
pause
