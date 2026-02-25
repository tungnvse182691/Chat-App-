# ?? H??NG D?N CHAT CÙNG B?N BÈ QUA M?NG LAN (WIFI)

## ?? YÊU C?U
- T?t c? máy ph?i **cùng m?ng WiFi**
- Máy HOST (ch?y backend) c?n:
  - MySQL ?ang ch?y
  - Visual Studio ho?c .NET SDK
  - Port 5000 m? trên firewall

---

## ??? PH?N 1: NG??I CH?Y BACKEND (MÁY HOST)

### B??c 1: L?y ??a ch? IP
```cmd
ipconfig
```
Tìm dòng **IPv4 Address**, ví d?: `192.168.1.100`
? **G?i IP này cho b?n bè!**

### B??c 2: Ki?m tra MySQL
- ??m b?o MySQL ?ang ch?y
- Database: `chatapp`
- User: `root`
- Password: `12345`

N?u ch?a có database:
```sql
CREATE DATABASE chatapp;
```

### B??c 3: Ch?y backend
- M? d? án trong Visual Studio
- Nh?n **F5** ho?c **Ctrl+F5**
- Backend ch?y t?i: `http://0.0.0.0:5000`

### B??c 4: M? Firewall cho Port 5000
**Cách 1: Qua GUI**
1. M? **Windows Defender Firewall with Advanced Security**
2. Click **Inbound Rules** ? **New Rule**
3. Rule Type: **Port** ? Next
4. TCP, Specific local ports: **5000** ? Next
5. Allow the connection ? Next
6. Domain, Private, Public (ch?n t?t c?) ? Next
7. Name: **ChatApp API** ? Finish

**Cách 2: Qua PowerShell (ch?y as Administrator)**
```powershell
New-NetFirewallRule -DisplayName "ChatApp API" -Direction Inbound -Protocol TCP -LocalPort 5000 -Action Allow
```

### B??c 5: Test trên máy HOST
M? trình duy?t: `http://localhost:5000/test-chat.html`

---

## ?? PH?N 2: B?N BÈ (CLIENT)

### B??c 1: K?t n?i WiFi
K?t n?i cùng WiFi v?i máy HOST

### B??c 2: M? trình duy?t
Truy c?p:
```
http://192.168.1.100:5000/test-chat.html
```
(Thay `192.168.1.100` b?ng IP máy HOST)

### B??c 3: Nh?p thông tin
- **IP máy HOST:** `192.168.1.100` (IP b?n nh?n ???c)
- **Tên c?a b?n:** Nh?p tên hi?n th?
- Nh?n **?? Ti?p theo**

### B??c 4: Ch?n phòng
- **N?u phòng ?ã có:** Ch?n phòng ?? vào
- **T?o phòng m?i:** Nh?p tên phòng ? **? T?o phòng**

### B??c 5: Chat!
- G?i tin nh?n v?n b?n
- G?i emoji ??
- G?i file/?nh (nh?n ??)

---

## ?? X? LÝ S? C?

### ? L?i "Không th? k?t n?i t?i http://..."
**Nguyên nhân:**
- Backend ch?a ch?y
- IP sai
- Firewall ch?n
- Không cùng WiFi

**Gi?i pháp:**
1. Ki?m tra backend ?ang ch?y (máy HOST)
2. Ki?m tra l?i IP: `ipconfig`
3. T?t Firewall t?m ?? test:
   ```powershell
   Set-NetFirewallProfile -Profile Domain,Public,Private -Enabled False
   ```
   (Nh? b?t l?i sau!)
4. Ping th? t? máy client:
   ```cmd
   ping 192.168.1.100
   ```

### ? Không nh?n ???c tin nh?n real-time
**Nguyên nhân:** SignalR không k?t n?i

**Gi?i pháp:**
- M? Console trình duy?t (F12) ? xem l?i
- Ki?m tra CORS ?ã c?u hình ?úng (?ã OK trong code)

### ? MySQL connection failed
**Gi?i pháp:**
```sql
-- T?o user cho MySQL
CREATE USER 'root'@'localhost' IDENTIFIED BY '12345';
GRANT ALL PRIVILEGES ON chatapp.* TO 'root'@'localhost';
FLUSH PRIVILEGES;
```

---

## ?? TEST NHANH

### Test 1: Ki?m tra API
M? trình duy?t trên máy client:
```
http://192.168.1.100:5000/api/conversation
```
? Ph?i tr? v? JSON (có th? r?ng `[]`)

### Test 2: Ki?m tra ping
T? máy client:
```cmd
ping 192.168.1.100
```
? Ph?i có Reply

### Test 3: Ki?m tra port
T? máy client (PowerShell):
```powershell
Test-NetConnection -ComputerName 192.168.1.100 -Port 5000
```
? TcpTestSucceeded: True

---

## ?? TÍNH N?NG

? Chat real-time qua SignalR
? G?i tin nh?n v?n b?n
? G?i emoji
? G?i file/hình ?nh (upload b?t ??ng b?)
? Xem preview ?nh fullsize
? T?o nhi?u phòng chat
? T? ??ng t?i l?ch s? tin nh?n

---

## ?? G?I Ý

### Chia s? IP nhanh
G?i cho b?n bè ???ng link:
```
http://192.168.1.100:5000/test-chat.html
```

### QR Code (option)
Dùng tool t?o QR code t? link trên ? b?n bè quét là vào ngay!

### Ngrok (n?u mu?n chat qua Internet)
```bash
ngrok http 5000
```
? Nh?n ???c URL public, g?i cho b?n bè ? xa

---

## ?? B?O M?T

?? **L?u ý:**
- ?ây là ?ng d?ng demo, **không có authentication**
- Không dùng password MySQL m?c ??nh trong production
- Ch? nên dùng trong m?ng LAN tin c?y
- N?u deploy lên Internet, c?n thêm:
  - Authentication/Authorization
  - HTTPS
  - Rate limiting
  - File upload validation

---

## ?? NÂNG CAO

### Ch?y backend nh? Windows Service
?? backend t? ??ng ch?y khi kh?i ??ng Windows:
```powershell
# Publish app
dotnet publish -c Release -o C:\ChatApp\publish

# Cài NSSM (Non-Sucking Service Manager)
# T?o service
nssm install ChatAppService "C:\ChatApp\publish\ChatApp.API.exe"
nssm start ChatAppService
```

### Ch?y trên nhi?u port
S?a `launchSettings.json`:
```json
"applicationUrl": "http://0.0.0.0:5000;http://0.0.0.0:8080"
```

---

## ?? LIÊN H?
N?u g?p v?n ??, check console logs:
- Backend: Output window trong Visual Studio
- Frontend: F12 ? Console tab

**Chúc b?n chat vui v?! ??**
