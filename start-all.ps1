# URL Shortener - Multi-Server Startup Script
# This script starts 3 backend servers and 1 load balancer

Write-Host "🚀 Starting URL Shortener with Load Balancer..." -ForegroundColor Green
Write-Host ""

# Kill any existing processes on our ports
Write-Host "🧹 Cleaning up existing processes..." -ForegroundColor Yellow
Get-NetTCPConnection -LocalPort 5000,5001,5002,5003 -ErrorAction SilentlyContinue | ForEach-Object {
    $processId = $_.OwningProcess
    if ($processId -gt 0) {
        Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
        Write-Host "   Stopped process on port $($_.LocalPort)" -ForegroundColor Red
    }
}

Start-Sleep -Seconds 2

# Start backend servers in separate PowerShell windows
Write-Host "🔧 Starting Backend Servers..." -ForegroundColor Cyan

$backendPath = ".\backend"

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendPath'; Write-Host '🟢 Backend Server 1 - Port 5001' -ForegroundColor Green; node server.js 5001"
Start-Sleep -Seconds 1

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendPath'; Write-Host '🟡 Backend Server 2 - Port 5002' -ForegroundColor Yellow; node server.js 5002"
Start-Sleep -Seconds 1

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendPath'; Write-Host '🔵 Backend Server 3 - Port 5003' -ForegroundColor Blue; node server.js 5003"
Start-Sleep -Seconds 3

# Start load balancer
Write-Host "⚖️  Starting Load Balancer..." -ForegroundColor Magenta
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host '🔀 Load Balancer - Port 5000' -ForegroundColor Magenta; node load-balancer.js"
Start-Sleep -Seconds 2

# Start frontend
Write-Host "🌐 Starting Frontend..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '.\frontend'; Write-Host '⚛️  React Frontend' -ForegroundColor Green; npm start"

Write-Host ""
Write-Host "✅ All services are starting up!" -ForegroundColor Green
Write-Host ""
Write-Host "📊 Architecture:" -ForegroundColor White
Write-Host "   Frontend (React)     → http://localhost:3000" -ForegroundColor Green
Write-Host "   Load Balancer        → http://localhost:5000" -ForegroundColor Magenta
Write-Host "   Backend Server 1     → http://localhost:5001" -ForegroundColor Green
Write-Host "   Backend Server 2     → http://localhost:5002" -ForegroundColor Yellow
Write-Host "   Backend Server 3     → http://localhost:5003" -ForegroundColor Blue
Write-Host ""
Write-Host "🔍 Useful URLs:" -ForegroundColor White
Write-Host "   App:                 http://localhost:3000" -ForegroundColor Cyan
Write-Host "   Load Balancer Status: http://localhost:5000/status" -ForegroundColor Cyan
Write-Host "   API Health Check:    http://localhost:5000/health" -ForegroundColor Cyan
Write-Host ""
Write-Host "⏱️  Please wait a few seconds for all services to be ready..." -ForegroundColor Yellow

# Keep the window open
Read-Host "Press Enter to exit (this will not stop the running services)"