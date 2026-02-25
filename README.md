# 💬 Chat Application Frontend

Real-time chat application built with **React 18**, **TypeScript**, **Vite**, **TailwindCSS**, and **SignalR**.

## 🚀 Features

✅ **Real-time messaging** via SignalR  
✅ **Multiple conversations** support  
✅ **File upload** with chunking (images & files)  
✅ **Auto-scroll** to latest messages  
✅ **Responsive UI** with TailwindCSS  
✅ **TypeScript** for type safety  
✅ **Simple authentication** (username-based)

## 📋 Prerequisites

- **Node.js** 18+ and npm/yarn
- **Backend API** running on `http://localhost:5000`
  - Must have CORS enabled for `http://localhost:5173`
  - Required endpoints: User, Conversation, Message, File APIs
  - SignalR Hub at `/chatHub`

## 🛠️ Installation

1. **Clone or navigate to the project directory:**
   ```bash
   cd chat-app
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Verify backend is running:**
   - Ensure backend API is accessible at `http://localhost:5000`
   - Test SignalR hub at `http://localhost:5000/chatHub`

## 🏃 Running the Application

### Development Mode

```bash
npm run dev
```

The app will start at **http://localhost:5173**

### Build for Production

```bash
npm run build
```

Output will be in the `dist/` folder.

### Preview Production Build

```bash
npm run preview
```

## 📁 Project Structure

```
src/
├── components/          # React components
│   ├── ChatArea.tsx    # Main chat interface
│   ├── ChatPage.tsx    # Chat page container
│   ├── LoginPage.tsx   # Login screen
│   ├── MessageInput.tsx # Message input with file upload
│   ├── MessageItem.tsx  # Individual message display
│   ├── Sidebar.tsx      # Conversations list
│   └── UserPanel.tsx    # User info panel
├── contexts/            # React contexts
│   ├── AuthContext.tsx  # User authentication state
│   └── ChatContext.tsx  # Chat state management
├── services/            # API & Services
│   ├── api.ts           # REST API calls (Axios)
│   ├── fileUpload.ts    # File chunking & upload logic
│   └── signalr.ts       # SignalR connection
├── types/               # TypeScript definitions
│   └── index.ts         # All type definitions
├── utils/               # Utility functions
│   ├── fileHelpers.ts   # File utilities
│   └── formatDate.ts    # Date formatting
├── App.tsx              # Root component
├── main.tsx             # Entry point
└── index.css            # Global styles
```

## 🔌 Backend API Integration

### Base URL
```typescript
const API_BASE_URL = 'http://localhost:5000/api';
```

### SignalR Hub
```typescript
const HUB_URL = 'http://localhost:5000/chatHub';
```

### Required API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/User` | POST | Create new user |
| `/api/User` | GET | Get all users |
| `/api/Conversation` | POST | Create conversation |
| `/api/Conversation` | GET | Get all conversations |
| `/api/Message` | POST | Send message |
| `/api/Message/{conversationId}` | GET | Get messages |
| `/api/File/upload-chunk` | POST | Upload file chunk |
| `/api/File/merge` | POST | Merge file chunks |

### SignalR Methods

**Client → Server:**
- `JoinConversation(conversationId: string)`
- `LeaveConversation(conversationId: string)`
- `SendMessageRealtime(message: Message)`

**Server → Client:**
- `ReceiveMessage(message: Message)`
- `UserJoined(connectionId: string)`
- `UserLeft(connectionId: string)`

## 💡 Usage Guide

### 1. Login
- Enter your username (required)
- Optionally add an avatar URL
- Click "Login"

### 2. Create Conversation
- Click "New Conversation" button
- Enter conversation name (optional)
- Click "Create"

### 3. Send Messages
- Select a conversation from sidebar
- Type your message in the input box
- Press Enter or click "Send"
- Use Shift+Enter for new line

### 4. Upload Files
- Click the attachment icon (📎)
- Select an image or file (max 100MB)
- File will be chunked and uploaded automatically
- Message will be sent with file attachment

### 5. Message Types
- **Text**: Regular text messages
- **Image**: Images displayed with preview
- **File**: Files with download link

## ⚙️ Configuration

### Change Backend URL

Edit [src/services/api.ts](src/services/api.ts):
```typescript
const API_BASE_URL = 'http://your-backend-url/api';
```

Edit [src/services/signalr.ts](src/services/signalr.ts):
```typescript
const HUB_URL = 'http://your-backend-url/chatHub';
```

### Change Chunk Size

Edit [src/services/fileUpload.ts](src/services/fileUpload.ts):
```typescript
const CHUNK_SIZE = 1024 * 1024; // 1MB (adjust as needed)
```

### Max File Size

Edit [src/components/MessageInput.tsx](src/components/MessageInput.tsx):
```typescript
if (!validateFileSize(file, 100)) { // 100MB limit
  alert('File size must be less than 100MB');
  return;
}
```

## 🎨 Customization

### TailwindCSS

Customize theme in [tailwind.config.js](tailwind.config.js):
```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        // Add custom colors
      }
    }
  }
}
```

### Color Scheme

Avatar colors are defined in [src/utils/fileHelpers.ts](src/utils/fileHelpers.ts):
```typescript
const colors = [
  'bg-red-500',
  'bg-blue-500',
  // Add more colors
];
```

## 🐛 Troubleshooting

### CORS Issues
- Ensure backend has CORS enabled for `http://localhost:5173`
- Check browser console for CORS errors

### SignalR Connection Failed
- Verify backend SignalR hub is running at `/chatHub`
- Check WebSocket support in your browser
- Look for connection errors in console

### Messages Not Appearing
- Ensure you're joined to the conversation
- Check SignalR connection status
- Verify message type is correct (0=Text, 1=Image, 2=File)

### File Upload Failing
- Check file size (must be ≤ 100MB)
- Verify backend file upload endpoints
- Check network tab for failed requests

## 📝 Development Notes

### TypeScript
- All types are defined in [src/types/index.ts](src/types/index.ts)
- Use strict mode for better type safety

### State Management
- **AuthContext**: User authentication state
- **ChatContext**: Conversations & messages state
- Uses React Context API (no Redux needed)

### Real-time Updates
- SignalR automatically broadcasts messages
- Frontend listens to `ReceiveMessage` event
- Messages are deduplicated by ID

### File Upload Flow
1. File is chunked into 1MB parts
2. Each chunk uploaded sequentially
3. Progress tracked and displayed
4. Chunks merged on backend
5. Message sent with file URL

## 🔒 Security Notes

⚠️ **This is a demo application. For production use:**
- Implement proper authentication (JWT, OAuth)
- Add authorization checks
- Validate file types on backend
- Sanitize user inputs
- Use HTTPS
- Implement rate limiting

## 📦 Dependencies

### Production
- `react` ^18.2.0
- `react-dom` ^18.2.0
- `@microsoft/signalr` ^8.0.0
- `axios` ^1.6.5
- `react-router-dom` ^6.21.3

### Development
- `typescript` ^5.3.3
- `vite` ^5.0.12
- `tailwindcss` ^3.4.1
- `@vitejs/plugin-react` ^4.2.1

## 📄 License

MIT License - feel free to use this project for learning or commercial purposes.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📧 Support

For issues or questions:
- Check the troubleshooting section
- Review browser console logs
- Verify backend API is running correctly

---

**Built with ❤️ using React, TypeScript, and Vite**
