$env:Path = 'C:\Program Files\nodejs;' + $env:Path
Set-Location 'C:\Users\RUDAR\Desktop\Carnomics\backend'
Write-Host 'Seeding database with sample cars...' -ForegroundColor Cyan
& 'C:\Program Files\nodejs\node.exe' seed.js
