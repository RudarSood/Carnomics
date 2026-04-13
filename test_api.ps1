$env:Path = 'C:\Program Files\nodejs;' + $env:Path

Write-Host 'Testing register endpoint...' -ForegroundColor Cyan
$body = '{"name":"Test User","email":"test@carnomics.in","password":"test123"}'
try {
    $r = Invoke-WebRequest -Uri 'http://localhost:5000/api/users/register' -Method POST -Body $body -ContentType 'application/json' -UseBasicParsing -TimeoutSec 10
    Write-Host ('Register: ' + $r.StatusCode + ' ' + $r.Content.Substring(0, [Math]::Min(120, $r.Content.Length))) -ForegroundColor Green
} catch {
    Write-Host ('Register error: ' + $_.Exception.Message) -ForegroundColor Red
}

Write-Host ''
Write-Host 'Testing login endpoint...' -ForegroundColor Cyan
$loginBody = '{"email":"test@carnomics.in","password":"test123"}'
try {
    $r2 = Invoke-WebRequest -Uri 'http://localhost:5000/api/users/login' -Method POST -Body $loginBody -ContentType 'application/json' -UseBasicParsing -TimeoutSec 10
    Write-Host ('Login: ' + $r2.StatusCode + ' ' + $r2.Content.Substring(0, [Math]::Min(120, $r2.Content.Length))) -ForegroundColor Green
} catch {
    Write-Host ('Login error: ' + $_.Exception.Message) -ForegroundColor Red
}

Write-Host ''
Write-Host 'Testing cars API...' -ForegroundColor Cyan
try {
    $r3 = Invoke-WebRequest -Uri 'http://localhost:5000/api/cars' -UseBasicParsing -TimeoutSec 10
    Write-Host ('Cars: ' + $r3.StatusCode + ' count=' + ($r3.Content | ConvertFrom-Json).count) -ForegroundColor Green
} catch {
    Write-Host ('Cars error: ' + $_.Exception.Message) -ForegroundColor Red
}
