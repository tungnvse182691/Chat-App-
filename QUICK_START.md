# ?? QUICK START - Chat qua WiFi trong 5 phút!

## MÁY HOST (ng??i ch?y backend)

### 1. L?y IP
```cmd
ipconfig
```
? Tìm **IPv4 Address** (ví d?: `192.168.1.100`)

### 2. M? Firewall
```powershell
# Ch?y PowerShell as Administrator
New-NetFirewallRule -DisplayName "ChatApp API" -Direction Inbound -Protocol TCP -LocalPort 5000 -Action Allow
```

### 3. Ch?y app
- Visual Studio: nh?n **F5**
- Backend ch?y t?i: `http://0.0.0.0:5000`

### 4. G?i link cho b?n bè
```
http://192.168.1.100:5000/test-chat.html
```
(Thay IP c?a b?n vào)

---

## B?N BÈ (client)

### 1. M? link
```
http://192.168.1.100:5000/test-chat.html
```

### 2. Nh?p thông tin
- **IP máy HOST:** `192.168.1.100`
- **Tên:** Tên c?a b?n
- Nh?n **Ti?p theo**

### 3. T?o/ch?n phòng ? Chat!

---

## ?? L?i ph? bi?n

### "Không th? k?t n?i"
1. Ki?m tra cùng WiFi
2. Ping th?: `ping 192.168.1.100`
3. T?t Firewall test th?
4. Ki?m tra backend ?ang ch?y

### "MySQL error"
- ??m b?o MySQL ch?y
- Database `chatapp` ?ã t?o

---

## ? Test nhanh
M? trình duy?t (máy client):
```
http://192.168.1.100:5000/api/conversation
```
? N?u th?y `[]` ho?c JSON ? OK!

**Xong! B?t ??u chat thôi! ??**
