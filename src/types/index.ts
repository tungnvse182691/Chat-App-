// ==================== ENUMS ====================

export enum MessageType {
  Text = 0,
  Image = 1,
  File = 2
}

// ==================== API MODELS ====================

export interface User {
  id: string; // GUID
  username: string;
  avatarUrl?: string;
  createdAt: string; // ISO DateTime
}

export interface Conversation {
  id: string; // GUID
  name?: string;
  createdAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderUsername: string; // Auto joined from DB
  content?: string;
  messageType: MessageType;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  createdAt: string;
}

// ==================== REQUEST MODELS ====================

export interface CreateUserRequest {
  username: string;
  avatarUrl?: string;
}

export interface CreateConversationRequest {
  name?: string;
}

export interface CreateMessageRequest {
  conversationId: string;
  senderId: string;
  content?: string;
  messageType: MessageType;
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
}

export interface MergeFileRequest {
  fileId: string;
  fileName: string;
  totalChunks: number;
}

// ==================== RESPONSE MODELS ====================

export interface ChunkUploadResponse {
  chunkIndex: number;
  uploaded: boolean;
}

export interface MergeFileResponse {
  fileUrl: string;
  fileName: string;
  fileSize: number;
}

// ==================== UI STATE MODELS ====================

export interface ConversationWithMeta extends Conversation {
  messageCount?: number;
  lastMessage?: Message;
  unreadCount?: number;
}

export interface UploadProgress {
  fileId: string;
  fileName: string;
  progress: number; // 0-100
  status: 'uploading' | 'merging' | 'completed' | 'failed';
}
