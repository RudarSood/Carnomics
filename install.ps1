$outFile = 'C:\Users\RUDAR\AppData\Local\Temp\nodejs_lts.msi'
Write-Host 'Downloading Node.js v20 LTS...' -ForegroundColor Cyan
Invoke-WebRequest -Uri 'https://nodejs.org/dist/v20.18.0/node-v20.18.0-x64.msi' -OutFile $outFile -UseBasicParsing
Write-Host ('Downloaded ' + [Math]::Round((Get-Item $outFile).Length / 1MB, 1) + ' MB') -ForegroundColor Green

Write-Host 'Installing Node.js (click Yes on UAC)...' -ForegroundColor Yellow
$proc = Start-Process -FilePath 'msiexec.exe' -ArgumentList "/i `"$outFile`" /passive /norestart ADDLOCAL=ALL" -Wait -PassThru
if ($proc.ExitCode -eq 0) {
    Write-Host 'Node.js installed successfully!' -ForegroundColor Green
} else {
    Write-Host ('Install exit code: ' + $proc.ExitCode) -ForegroundColor Red
}

# Refresh PATH
$env:Path = [System.Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [System.Environment]::GetEnvironmentVariable('Path','User')

Write-Host ''
Write-Host 'Installing backend npm packages...' -ForegroundColor Cyan
Set-Location 'C:\Users\RUDAR\Desktop\Carnomics\backend'
npm install
Write-Host 'Backend packages installed!' -ForegroundColor Green

Write-Host ''
Write-Host 'Installing live-server globally...' -ForegroundColor Cyan
npm install -g live-server nodemon
Write-Host 'Done!' -ForegroundColor Green

Write-Host ''
Write-Host '=== All Done! ===' -ForegroundColor Green
Write-Host 'Now run: start.bat' -ForegroundColor Yellow
