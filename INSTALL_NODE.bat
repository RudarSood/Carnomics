@echo off
title Carnomics — Install Dependencies
echo.
echo  Right-click this file and choose "Run as administrator"
echo  if the install does not work.
echo.

powershell -NoProfile -ExecutionPolicy Bypass -Command "& {
    Write-Host ''
    Write-Host '  =============================================' -ForegroundColor Cyan
    Write-Host '   CARNOMICS — Installing All Dependencies' -ForegroundColor Cyan
    Write-Host '  =============================================' -ForegroundColor Cyan

    # --- Step 1: Node.js ---
    Write-Host ''
    Write-Host '[1/3] Checking Node.js...' -ForegroundColor Yellow
    $nodeOk = $false
    try { $v = node --version 2>&1; if ($v -match 'v') { Write-Host \"  [OK] $v already installed\" -ForegroundColor Green; $nodeOk = $true } } catch {}

    if (-not $nodeOk) {
        Write-Host '  Downloading Node.js v20 LTS (~30MB)...' -ForegroundColor Yellow
        $msi = \"$env:TEMP\nodejs_lts.msi\"
        Invoke-WebRequest -Uri 'https://nodejs.org/dist/v20.18.0/node-v20.18.0-x64.msi' -OutFile $msi -UseBasicParsing
        Write-Host '  Installing (click Yes on UAC prompt)...' -ForegroundColor Yellow
        Start-Process msiexec -ArgumentList \"/i `\"$msi`\" /passive /norestart\" -Wait
        Write-Host '  [OK] Node.js installed! Please open a NEW terminal after this.' -ForegroundColor Green
    }

    # --- Step 2: Backend packages ---
    Write-Host ''
    Write-Host '[2/3] Installing backend npm packages...' -ForegroundColor Yellow
    $backend = Join-Path $PSScriptRoot 'backend'
    if (Test-Path $backend) {
        Push-Location $backend
        npm install
        Pop-Location
        Write-Host '  [OK] Backend packages ready' -ForegroundColor Green
    } else { Write-Host '  [WARN] backend/ not found' -ForegroundColor Magenta }

    # --- Step 3: live-server ---
    Write-Host ''
    Write-Host '[3/3] Installing live-server globally...' -ForegroundColor Yellow
    npm install -g live-server 2>&1 | Out-Null
    Write-Host '  [OK] live-server ready' -ForegroundColor Green

    Write-Host ''
    Write-Host '  =============================================' -ForegroundColor Green
    Write-Host '   All Done! Now set your Atlas password in:' -ForegroundColor Green
    Write-Host '   backend\.env  then run  start.bat' -ForegroundColor Green
    Write-Host '  =============================================' -ForegroundColor Green
    Write-Host ''
}"
pause
