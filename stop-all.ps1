# URL Shortener - Stop All Services Script

Write-Host "🛑 Stopping all URL Shortener services..." -ForegroundColor Red
Write-Host ""

# Find and stop processes on our ports
$ports = @(3000, 5000, 5001, 5002, 5003)

foreach ($port in $ports) {
    try {
        $connections = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
        foreach ($connection in $connections) {
            $processId = $connection.OwningProcess
            if ($processId -gt 0) {
                $process = Get-Process -Id $processId -ErrorAction SilentlyContinue
                if ($process) {
                    Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
                    Write-Host "✅ Stopped $($process.ProcessName) on port $port (PID: $processId)" -ForegroundColor Green
                }
            }
        }
    }
    catch {
        Write-Host "ℹ️  No process running on port $port" -ForegroundColor Gray
    }
}

# Also try to stop by process name
$processNames = @("node", "npm")
foreach ($processName in $processNames) {
    $processes = Get-Process -Name $processName -ErrorAction SilentlyContinue
    foreach ($process in $processes) {
        if ($process.MainWindowTitle -like "*Backend-Server*" -or 
            $process.MainWindowTitle -like "*Load-Balancer*" -or 
            $process.MainWindowTitle -like "*Frontend*") {
            Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
            Write-Host "✅ Stopped $($process.ProcessName) (PID: $($process.Id))" -ForegroundColor Green
        }
    }
}

Write-Host ""
Write-Host "🔄 All URL Shortener services have been stopped!" -ForegroundColor Yellow
Write-Host ""

Read-Host "Press Enter to continue"