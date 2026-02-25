# START CHAT APP BACKEND
# Chạy file này để khởi động backend

Write-Host "🚀 Starting ChatApp Backend..." -ForegroundColor Green

# Navigate to API folder
Set-Location "c:\ChatApp\ChatApp.API"

# Display IP
$IP = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object {$_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.*"}).IPAddress
Write-Host ""
Write-Host "📡 Your IP Address: $IP" -ForegroundColor Cyan
Write-Host ""
Write-Host "✅ Backend will be available at:" -ForegroundColor Yellow
Write-Host "   - Local:   http://localhost:5000" -ForegroundColor White
Write-Host "   - Network: http://${IP}:5000" -ForegroundColor White
Write-Host ""
Write-Host "🔗 API Endpoints:" -ForegroundColor Yellow
Write-Host "   - http://${IP}:5000/api/User" -ForegroundColor White
Write-Host "   - http://${IP}:5000/api/Conversation" -ForegroundColor White
Write-Host "   - http://${IP}:5000/api/Message" -ForegroundColor White
Write-Host ""
Write-Host "⚡ Starting server..." -ForegroundColor Green
Write-Host "   Press Ctrl+C to stop" -ForegroundColor Gray
Write-Host ""

# Run the API
dotnet run
