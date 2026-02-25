# ChatApp Backend API Endpoints

## Base URL
```
http://localhost:5000/api
```

## 📁 File Upload API

### 1. Simple Upload (Direct) - Cho file nhỏ
**Endpoint:** `POST /File/upload`

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body (FormData):
  - `file` (IFormFile) - File cần upload

**Response:**
```json
{
  "fileUrl": "/uploads/filename.jpg",
  "fileName": "filename.jpg",
  "fileSize": 123456
}
```

**Example FE Code:**
```typescript
const formData = new FormData();
formData.append('file', file);

const response = await axios.post('/File/upload', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
```

---

### 2. Chunk Upload - Cho file lớn
**Endpoint:** `POST /File/upload-chunk`

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body (FormData):
  - `file` (IFormFile) - Chunk data
  - `fileId` (string) - UUID của file
  - `chunkIndex` (int) - Index của chunk (0-based)
  - `totalChunks` (int) - Tổng số chunks

**Response:**
```json
{
  "message": "Chunk uploaded successfully",
  "chunkIndex": 0
}
```

**Example FE Code:**
```typescript
const formData = new FormData();
formData.append('file', chunk, 'chunk.blob');
formData.append('fileId', fileId);
formData.append('chunkIndex', chunkIndex.toString());
formData.append('totalChunks', totalChunks.toString());

await axios.post('/File/upload-chunk', formData);
```

---

### 3. Merge Chunks
**Endpoint:** `POST /File/merge`

**Request:**
- Method: `POST`
- Content-Type: `application/json`
- Body (JSON):
```json
{
  "fileId": "uuid-string",
  "fileName": "original-filename.jpg",
  "totalChunks": 10
}
```

**Response:**
```json
{
  "fileUrl": "/uploads/original-filename.jpg",
  "fileName": "original-filename.jpg",
  "fileSize": 1234567
}
```

**Example FE Code:**
```typescript
const response = await axios.post('/File/merge', {
  fileId: fileId,
  fileName: fileName,
  totalChunks: totalChunks
});
```

---

## 💬 User API

### Create User
**Endpoint:** `POST /User`

**Request Body:**
```json
{
  "username": "TommyNe"
}
```

**Response:**
```json
{
  "id": "uuid",
  "username": "TommyNe",
  "avatarUrl": null,
  "createdAt": "2026-02-13T12:00:00Z"
}
```

### Get All Users
**Endpoint:** `GET /User`

### Get User by ID
**Endpoint:** `GET /User/{id}`

---

## 💬 Conversation API

### Create Conversation
**Endpoint:** `POST /Conversation`

**Request Body:**
```json
{
  "name": "HI"
}
```

### Get All Conversations
**Endpoint:** `GET /Conversation`

### Get Conversation by ID
**Endpoint:** `GET /Conversation/{id}`

---

## 💬 Message API

### Send Message
**Endpoint:** `POST /Message`

**Request Body (Text Message):**
```json
{
  "conversationId": "uuid",
  "senderId": "uuid",
  "content": "Hello!",
  "messageType": 0
}
```

**Request Body (File Message):**
```json
{
  "conversationId": "uuid",
  "senderId": "uuid",
  "content": "",
  "messageType": 1,
  "fileName": "image.jpg",
  "fileUrl": "/uploads/image.jpg",
  "fileSize": 123456
}
```

**MessageType Values:**
- `0` = Text
- `1` = File

### Get Messages by Conversation
**Endpoint:** `GET /Message/{conversationId}`

---

## 🔌 SignalR Hub

**Hub URL:** `ws://localhost:5000/chatHub`

### Events to Listen:
- `ReceiveMessage` - Nhận message mới
- `UserJoined` - User join conversation

### Methods to Call:
- `JoinConversation(conversationId)` - Join vào conversation
- `SendMessage(message)` - Gửi message real-time

---

## 📋 DTO Structures

### UploadChunkDto (FormData)
```typescript
{
  file: Blob,           // IFormFile
  fileId: string,       // UUID
  chunkIndex: number,   // int
  totalChunks: number   // int
}
```

### MergeFileDto (JSON)
```typescript
{
  fileId: string,
  fileName: string,
  totalChunks: number
}
```

### CreateMessageDto (JSON)
```typescript
{
  conversationId: string,
  senderId: string,
  content: string,
  messageType: number,    // 0=Text, 1=File
  fileName?: string,      // Optional
  fileUrl?: string,       // Optional
  fileSize?: number       // Optional
}
```

---

## ⚙️ CORS Configuration
Backend đã enable CORS cho:
- `http://localhost:5173`
- `http://localhost:5174`
- `http://localhost:5175`
- `http://localhost:3000`

**Allow:** All headers, All methods, Credentials

---

## 📦 File Size Limits

**Maximum file size: 2GB (2,147,483,648 bytes)**

- Simple upload: 2GB max
- Chunk upload: 2GB max per file
- Chunk size: 1MB (configurable on FE)
- Request timeout: 10 minutes

**Frontend cần config:**
```typescript
// Increase axios timeout for large files
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 600000, // 10 minutes for large files
});

// Validate file size (max 2GB)
export const validateFileSize = (file: File, maxSizeMB = 2048): boolean => {
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  return file.size <= maxSizeBytes;
};
```

---

## 📝 Notes for Frontend

1. **File Upload Strategy:**
   - Files < 5MB: Dùng `/File/upload` (simple)
   - Files ≥ 5MB: Dùng chunk upload với `/File/upload-chunk` + `/File/merge`

2. **FormData Field Names:**
   - Phải ĐÚNG case-sensitive: `file`, `fileId`, `chunkIndex`, `totalChunks`
   - C# DTO sử dụng PascalCase nhưng ASP.NET model binding tự động convert

3. **File Storage:**
   - Uploaded files: `wwwroot/uploads/`
   - Temp chunks: `wwwroot/temp/{fileId}/`
   - Access uploaded files: `http://localhost:5000/uploads/filename.jpg`

4. **Emoji:**
   - Backend không xử lý emoji
   - FE tự implement emoji picker
   - Emoji được gửi như Unicode text thông thường trong `content`

5. **SignalR:**
   - Phải gọi `JoinConversation(conversationId)` trước khi nhận messages
   - `ReceiveMessage` sẽ broadcast đến tất cả users trong conversation
