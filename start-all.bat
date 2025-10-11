@echo off
echo.
echo 🚀 Starting URL Shortener with Load Balancer...
echo.

echo 🧹 Starting services...
echo.

echo 🔧 Starting Backend Servers...
start "Backend-Server-1" cmd /k "cd backend && echo 🟢 Backend Server 1 - Port 5001 && node server.js 5001"
timeout /t 1 /nobreak >nul

start "Backend-Server-2" cmd /k "cd backend && echo 🟡 Backend Server 2 - Port 5002 && node server.js 5002"
timeout /t 1 /nobreak >nul

start "Backend-Server-3" cmd /k "cd backend && echo 🔵 Backend Server 3 - Port 5003 && node server.js 5003"
timeout /t 3 /nobreak >nul

echo ⚖️  Starting Load Balancer...
start "Load-Balancer" cmd /k "echo 🔀 Load Balancer - Port 5000 && node load-balancer.js"
timeout /t 2 /nobreak >nul

echo 🌐 Starting Frontend...
start "Frontend" cmd /k "cd frontend && echo ⚛️  React Frontend && npm start"

echo.
echo ✅ All services are starting up!
echo.
echo 📊 Architecture:
echo    Frontend (React)     → http://localhost:3000
echo    Load Balancer        → http://localhost:5000
echo    Backend Server 1     → http://localhost:5001
echo    Backend Server 2     → http://localhost:5002
echo    Backend Server 3     → http://localhost:5003
echo.
echo 🔍 Useful URLs:
echo    App:                 http://localhost:3000
echo    Load Balancer Status: http://localhost:5000/status
echo    API Health Check:    http://localhost:5000/health
echo.
echo ⏱️  Please wait a few seconds for all services to be ready...
echo.
pause