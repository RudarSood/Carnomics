# Add Node.js to PATH for this session
$env:Path = 'C:\Program Files\nodejs;' + $env:Path

Write-Host ''
Write-Host '=== Carnomics Server Launcher ===' -ForegroundColor Cyan

# Verify node
$nodeVer = & 'C:\Program Files\nodejs\node.exe' --version 2>&1
Write-Host "Node.js: $nodeVer" -ForegroundColor Green

# Install backend packages
Write-Host ''
Write-Host '[1/2] Installing backend packages...' -ForegroundColor Yellow
Set-Location 'C:\Users\RUDAR\Desktop\Carnomics\backend'

if (-not (Test-Path 'node_modules')) {
    & 'C:\Program Files\nodejs\npm.cmd' install
    Write-Host 'Backend packages installed!' -ForegroundColor Green
} else {
    Write-Host 'Backend packages already installed.' -ForegroundColor Green
}

# Start backend in new window
Write-Host ''
Write-Host '[2/2] Starting servers...' -ForegroundColor Yellow

Start-Process cmd -ArgumentList '/k', 'title Carnomics BACKEND && set PATH=C:\Program Files\nodejs;%PATH% && cd /d C:\Users\RUDAR\Desktop\Carnomics\backend && node server.js'

Start-Sleep -Seconds 2

# Start frontend with live-server
Start-Process cmd -ArgumentList '/k', 'title Carnomics FRONTEND && set PATH=C:\Program Files\nodejs;%PATH% && npx live-server C:\Users\RUDAR\Desktop\Carnomics\frontend --port=8080 --no-browser'

Start-Sleep -Seconds 3

# Open browser
Start-Process 'http://localhost:8080'

Write-Host ''
Write-Host 'Both servers started!' -ForegroundColor Green
Write-Host 'Frontend: http://localhost:8080' -ForegroundColor Cyan
Write-Host 'Backend:  http://localhost:5000' -ForegroundColor Cyan
Write-Host 'Health:   http://localhost:5000/api/health' -ForegroundColor Cyan
