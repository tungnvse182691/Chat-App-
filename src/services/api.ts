import axios from 'axios';
import type {
  User,
  CreateUserRequest,
  Conversation,
  CreateConversationRequest,
  Message,
  CreateMessageRequest,
  ChunkUploadResponse,
  MergeFileRequest,
  MergeFileResponse
} from '../types';

// Base URL từ backend (cấu hình trong file .env)
const API_BASE_URL = `${import.meta.env.VITE_API_URL ?? 'http://localhost:5000'}/api`;

// Axios instance với config mặc định
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 600000, // 10 minutes for large files (max 2GB)
});

// ==================== USER API ====================

export const userApi = {
  /**
   * Tạo user mới
   */
  createUser: async (request: CreateUserRequest): Promise<User> => {
    const response = await apiClient.post<User>('/User', request);
    return response.data;
  },

  /**
   * Lấy tất cả users
   */
  getAllUsers: async (): Promise<User[]> => {
    const response = await apiClient.get<User[]>('/User');
    return response.data;
  },

  /**
   * Lấy user theo ID
   */
  getUserById: async (id: string): Promise<User> => {
    const response = await apiClient.get<User>(`/User/${id}`);
    return response.data;
  },
};

// ==================== CONVERSATION API ====================

export const conversationApi = {
  /**
   * Tạo conversation mới
   */
  createConversation: async (request: CreateConversationRequest): Promise<Conversation> => {
    const response = await apiClient.post<Conversation>('/Conversation', request);
    return response.data;
  },

  /**
   * Lấy tất cả conversations
   */
  getAllConversations: async (): Promise<Conversation[]> => {
    const response = await apiClient.get<Conversation[]>('/Conversation');
    return response.data;
  },

  /**
   * Lấy conversation theo ID
   */
  getConversationById: async (id: string): Promise<Conversation> => {
    const response = await apiClient.get<Conversation>(`/Conversation/${id}`);
    return response.data;
  },
};

// ==================== MESSAGE API ====================

export const messageApi = {
  /**
   * Gửi tin nhắn mới
   */
  sendMessage: async (request: CreateMessageRequest): Promise<Message> => {
    const response = await apiClient.post<Message>('/Message', request);
    return response.data;
  },

  /**
   * Lấy messages của một conversation
   */
  getMessagesByConversation: async (conversationId: string): Promise<Message[]> => {
    const response = await apiClient.get<Message[]>(`/Message/${conversationId}`);
    return response.data;
  },
};

// ==================== FILE API ====================

export const fileApi = {
  /**
   * Upload file trực tiếp (không chunk) - Simple Upload
   */
  uploadFile: async (file: File): Promise<{ fileUrl: string; fileName: string; fileSize: number }> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post('/File/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    // Backend trả về: { fileUrl, fileName, fileSize }
    return {
      fileUrl: response.data.fileUrl,
      fileName: response.data.fileName,
      fileSize: response.data.fileSize,
    };
  },

  /**
   * Upload một chunk của file
   */
  uploadChunk: async (
    fileId: string,
    chunkIndex: number,
    totalChunks: number,
    chunk: Blob
  ): Promise<ChunkUploadResponse> => {
    const formData = new FormData();
    formData.append('fileId', fileId);
    formData.append('chunkIndex', chunkIndex.toString());
    formData.append('totalChunks', totalChunks.toString());
    formData.append('file', chunk, `chunk_${chunkIndex}.bin`);

    const response = await apiClient.post<ChunkUploadResponse>(
      '/File/upload-chunk',
      formData
      // Không set Content-Type, để axios tự động set với boundary
    );
    return response.data;
  },

  /**
   * Merge các chunks thành file hoàn chỉnh
   */
  mergeChunks: async (request: MergeFileRequest): Promise<MergeFileResponse> => {
    const response = await apiClient.post<MergeFileResponse>('/File/merge', {
      fileId: request.fileId,
      fileName: request.fileName,
      totalChunks: request.totalChunks,
    });
    return response.data;
  },

  /**
   * Download file (workaround for CORS on static files)
   */
  downloadFile: async (fileUrl: string): Promise<Blob> => {
    const response = await apiClient.get(fileUrl.replace('/api', ''), {
      responseType: 'blob',
    });
    return response.data;
  },
};

export default apiClient;
