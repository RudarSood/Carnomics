Start-Sleep -Seconds 2
Write-Host 'Checking servers...'
try {
    $r = Invoke-WebRequest 'http://localhost:5000/api/health' -UseBasicParsing -TimeoutSec 5
    Write-Host ('Backend OK: ' + $r.StatusCode + ' ' + $r.Content) -ForegroundColor Green
} catch {
    Write-Host ('Backend not running: ' + $_.Exception.Message) -ForegroundColor Red
}
try {
    $r2 = Invoke-WebRequest 'http://localhost:8080' -UseBasicParsing -TimeoutSec 5
    Write-Host ('Frontend OK: ' + $r2.StatusCode) -ForegroundColor Green
} catch {
    Write-Host ('Frontend not running: ' + $_.Exception.Message) -ForegroundColor Red
}
