# ChatApp - ASP.NET Core 8 Web API với SignalR và MySQL

## Kiến trúc 3 lớp (3-Tier Architecture)

```
ChatApp.sln
├── ChatApp.API          (Presentation Layer)
├── ChatApp.BLL          (Business Logic Layer)
└── ChatApp.DAL          (Data Access Layer)
```

## Tính năng

✅ Real-time chat với SignalR  
✅ Upload file lớn (>= 1GB) bằng chunk upload  
✅ Hỗ trợ emoji (UTF8MB4)  
✅ Preview image (URL)  
✅ Async message sending trong khi upload  

## Yêu cầu hệ thống

- .NET 8 SDK
- MySQL Server 8.0+
- Visual Studio 2022 / Rider / VS Code

## Cài đặt

### 1. Clone/Download project

### 2. Cấu hình Database

Mở `ChatApp.API/appsettings.json` và chỉnh connection string:

```json
"ConnectionStrings": {
  "DefaultConnection": "server=localhost;database=chatapp;user=root;password=YOUR_PASSWORD;"
}
```

### 3. Chạy Migration

Mở terminal tại thư mục solution:

```powershell
# Restore packages
dotnet restore

# Tạo migration
dotnet ef migrations add InitialCreate --project ChatApp.DAL --startup-project ChatApp.API

# Update database
dotnet ef database update --project ChatApp.DAL --startup-project ChatApp.API
```

### 4. Chạy ứng dụng

```powershell
cd ChatApp.API
dotnet run
```

Hoặc nhấn F5 trong Visual Studio.

## API Endpoints

### Messages

- `POST /api/message` - Gửi tin nhắn
- `GET /api/message/{conversationId}` - Lấy tin nhắn theo conversation

### File Upload

- `POST /api/file/upload-chunk` - Upload chunk (multipart/form-data)
- `POST /api/file/merge` - Merge các chunks thành file hoàn chỉnh

### SignalR Hub

- Endpoint: `/chatHub`
- Methods:
  - `JoinConversation(conversationId)`
  - `LeaveConversation(conversationId)`
  - `SendMessageRealtime(message)`

## Database Schema

### Users
- Id (Guid, PK)
- Username
- AvatarUrl
- CreatedAt

### Conversations
- Id (Guid, PK)
- Name
- CreatedAt

### Messages
- Id (Guid, PK)
- ConversationId (FK)
- SenderId (FK)
- Content (utf8mb4)
- MessageType (enum: Text, Image, File)
- FileUrl
- FileName
- FileSize
- CreatedAt

## Upload File lớn - Flow

1. Frontend chia file thành chunks (100MB mỗi chunk)
2. Upload từng chunk qua API `/api/file/upload-chunk`
3. Khi upload xong tất cả chunks, gọi `/api/file/merge`
4. Backend ghép file và trả về URL
5. Gửi message với fileUrl qua `/api/message`

## Test với Swagger

Truy cập: `https://localhost:5001/swagger`

## Test SignalR

Sử dụng frontend hoặc công cụ như:
- SignalR Client (JavaScript)
- Postman (WebSocket)

## Lưu ý Production

- Đổi connection string trong appsettings.Production.json
- Enable authentication/authorization
- Rate limiting cho upload
- CDN cho static files
- Database backup strategy
- Logging và monitoring

## License

MIT
