# Script t? ??ng c?u hình Firewall cho ChatApp
# Ch?y PowerShell v?i quy?n Administrator

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  CHU?N B? MÁY CH? CHO CHATAPP" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 1. Ki?m tra quy?n Administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Write-Host "? L?i: Script này c?n ch?y v?i quy?n Administrator!" -ForegroundColor Red
    Write-Host "Cách ch?y: Click ph?i PowerShell ? Run as Administrator" -ForegroundColor Yellow
    Read-Host "Nh?n Enter ?? thoát"
    exit
}

Write-Host "? ?ang ch?y v?i quy?n Administrator" -ForegroundColor Green
Write-Host ""

# 2. Hi?n th? IP c?a máy
Write-Host "?? ??a ch? IP c?a máy này:" -ForegroundColor Cyan
$ipAddress = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object {$_.InterfaceAlias -notlike "*Loopback*" -and $_.IPAddress -notlike "169.254.*"}).IPAddress
foreach ($ip in $ipAddress) {
    Write-Host "   ?? $ip" -ForegroundColor Yellow
}
Write-Host ""
Write-Host "Các máy khác s? truy c?p: http://$($ipAddress[0]):5000/test-chat.html" -ForegroundColor Green
Write-Host ""

# 3. Ki?m tra Firewall rule ?ã t?n t?i ch?a
$ruleName = "ChatApp Port 5000"
$existingRule = Get-NetFirewallRule -DisplayName $ruleName -ErrorAction SilentlyContinue

if ($existingRule) {
    Write-Host "??  Firewall rule '$ruleName' ?ã t?n t?i" -ForegroundColor Yellow
    $choice = Read-Host "B?n có mu?n xóa và t?o l?i không? (y/n)"
    if ($choice -eq 'y') {
        Remove-NetFirewallRule -DisplayName $ruleName
        Write-Host "? ?ã xóa rule c?" -ForegroundColor Green
    } else {
        Write-Host "??  Gi? nguyên rule c?" -ForegroundColor Cyan
        Read-Host "Nh?n Enter ?? thoát"
        exit
    }
}

# 4. T?o Firewall rule m?i
Write-Host "?? ?ang t?o Firewall rule cho Port 5000..." -ForegroundColor Cyan
try {
    New-NetFirewallRule -DisplayName $ruleName `
                        -Direction Inbound `
                        -LocalPort 5000 `
                        -Protocol TCP `
                        -Action Allow `
                        -Profile Any `
                        -Description "Allow ChatApp Backend API on port 5000" | Out-Null
    
    Write-Host "? ?ã m? Port 5000 trên Firewall!" -ForegroundColor Green
} catch {
    Write-Host "? L?i khi t?o Firewall rule: $($_.Exception.Message)" -ForegroundColor Red
    Read-Host "Nh?n Enter ?? thoát"
    exit
}

Write-Host ""

# 5. Ki?m tra .NET 8 SDK
Write-Host "?? Ki?m tra .NET 8 SDK..." -ForegroundColor Cyan
$dotnetVersion = dotnet --list-sdks | Select-String "8.0"
if ($dotnetVersion) {
    Write-Host "? .NET 8 SDK ?ã cài ??t: $dotnetVersion" -ForegroundColor Green
} else {
    Write-Host "? Ch?a cài .NET 8 SDK!" -ForegroundColor Red
    Write-Host "T?i t?i: https://dotnet.microsoft.com/download/dotnet/8.0" -ForegroundColor Yellow
}

Write-Host ""

# 6. Ki?m tra MySQL
Write-Host "?? Ki?m tra MySQL..." -ForegroundColor Cyan
$mysqlService = Get-Service -Name "MySQL*" -ErrorAction SilentlyContinue
if ($mysqlService) {
    if ($mysqlService.Status -eq "Running") {
        Write-Host "? MySQL ?ang ch?y" -ForegroundColor Green
    } else {
        Write-Host "??  MySQL ?ã cài nh?ng ch?a ch?y. Kh?i ??ng MySQL tr??c khi ch?y Backend!" -ForegroundColor Yellow
    }
} else {
    Write-Host "??  Không tìm th?y MySQL service. ??m b?o MySQL ?ã ???c cài ??t!" -ForegroundColor Yellow
}

Write-Host ""

# 7. Tóm t?t
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  TÓM T?T" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "? Port 5000 ?ã ???c m? trên Firewall" -ForegroundColor Green
Write-Host "? IP máy Server: $($ipAddress[0])" -ForegroundColor Green
Write-Host ""
Write-Host "?? B??C TI?P THEO:" -ForegroundColor Yellow
Write-Host "1. Ch?y Backend:" -ForegroundColor White
Write-Host "   cd ChatApp.API" -ForegroundColor Cyan
Write-Host "   dotnet run" -ForegroundColor Cyan
Write-Host ""
Write-Host "2. Trên máy khác, m? trình duy?t:" -ForegroundColor White
Write-Host "   http://$($ipAddress[0]):5000/test-chat.html" -ForegroundColor Cyan
Write-Host ""
Write-Host "Xem chi ti?t trong file: HUONG_DAN_3_MAY.md" -ForegroundColor Yellow
Write-Host ""

Read-Host "Nh?n Enter ?? thoát"
