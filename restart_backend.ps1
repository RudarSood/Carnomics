# Kill any running node process on port 5000, then restart backend
$env:Path = 'C:\Program Files\nodejs;' + $env:Path

# Kill existing backend on port 5000
$proc = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess
if ($proc) {
    Stop-Process -Id $proc -Force -ErrorAction SilentlyContinue
    Write-Host 'Stopped old backend process.' -ForegroundColor Yellow
    Start-Sleep -Seconds 1
}

# Start fresh backend
Write-Host 'Starting backend with new Atlas connection...' -ForegroundColor Cyan
Start-Process cmd -ArgumentList '/k', 'title Carnomics BACKEND && set PATH=C:\Program Files\nodejs;%PATH% && cd /d C:\Users\RUDAR\Desktop\Carnomics\backend && node server.js'

Start-Sleep -Seconds 4

# Test health
try {
    $r = Invoke-WebRequest 'http://localhost:5000/api/health' -UseBasicParsing -TimeoutSec 5
    Write-Host ('Backend: ' + $r.Content) -ForegroundColor Green
} catch {
    Write-Host ('Backend not responding yet: ' + $_.Exception.Message) -ForegroundColor Red
}
