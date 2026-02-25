# HƯỚNG DẪN CHẠY FRONTEND

Write-Host "🎨 ChatApp Frontend Setup" -ForegroundColor Green
Write-Host ""

# Get IP
$IP = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object {$_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.*"}).IPAddress

Write-Host "📝 BƯỚC 1: Cập nhật API URL trong Frontend" -ForegroundColor Yellow
Write-Host ""
Write-Host "Mở file: src/services/api.ts" -ForegroundColor White
Write-Host ""
Write-Host "Thay đổi dòng:" -ForegroundColor White
Write-Host "  const API_BASE_URL = 'http://localhost:5000/api';" -ForegroundColor Gray
Write-Host ""
Write-Host "Thành:" -ForegroundColor White
Write-Host "  const API_BASE_URL = 'http://${IP}:5000/api';" -ForegroundColor Cyan
Write-Host ""
Write-Host "---" -ForegroundColor Gray
Write-Host ""

Write-Host "📝 BƯỚC 2: Chạy Frontend" -ForegroundColor Yellow
Write-Host ""
Write-Host "Chạy lệnh sau trong terminal:" -ForegroundColor White
Write-Host "  cd c:\tmp\chat-app" -ForegroundColor Cyan
Write-Host "  npm run dev -- --host" -ForegroundColor Cyan
Write-Host ""
Write-Host "---" -ForegroundColor Gray
Write-Host ""

Write-Host "📤 BƯỚC 3: Chia sẻ với bạn bè" -ForegroundColor Yellow
Write-Host ""
Write-Host "Gửi link này cho bạn bè (cùng WiFi):" -ForegroundColor White
Write-Host "  http://${IP}:5174" -ForegroundColor Green
Write-Host ""
Write-Host "---" -ForegroundColor Gray
Write-Host ""

Write-Host "⚠️  LƯU Ý:" -ForegroundColor Red
Write-Host "  - Backend phải đang chạy (START_BACKEND.ps1)" -ForegroundColor White
Write-Host "  - Bạn bè phải cùng WiFi với bạn" -ForegroundColor White
Write-Host "  - Nếu không kết nối được, tắt Firewall hoặc cho phép port 5000, 5174" -ForegroundColor White
Write-Host ""

Write-Host "Press any key to exit..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
