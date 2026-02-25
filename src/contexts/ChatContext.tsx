import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import type { Conversation, Message, ConversationWithMeta } from '../types';
import { conversationApi, messageApi } from '../services/api';
import { signalRService } from '../services/signalr';
import { useAuth } from './AuthContext';

interface ChatContextType {
  conversations: ConversationWithMeta[];
  currentConversation: Conversation | null;
  messages: Message[];
  isLoadingConversations: boolean;
  isLoadingMessages: boolean;
  loadConversations: () => Promise<void>;
  selectConversation: (conversation: Conversation) => Promise<void>;
  createConversation: (name?: string) => Promise<void>;
  sendMessage: (content: string, messageType: number, fileUrl?: string, fileName?: string, fileSize?: number) => Promise<void>;
  addMessageToList: (message: Message) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const [conversations, setConversations] = useState<ConversationWithMeta[]>([]);
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoadingConversations, setIsLoadingConversations] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);

  // Setup SignalR connection khi có user
  useEffect(() => {
    if (!currentUser) return;

    const setupSignalR = async () => {
      try {
        if (!signalRService.isConnected()) {
          await signalRService.startConnection();
        }

        // Listen for incoming messages
        signalRService.onReceiveMessage((message: Message) => {
          // Chỉ add message nếu thuộc conversation hiện tại
          if (currentConversation && message.conversationId === currentConversation.id) {
            setMessages((prev) => {
              // Tránh duplicate
              if (prev.find((m) => m.id === message.id)) {
                return prev;
              }
              return [...prev, message];
            });
          }
        });

        signalRService.onUserJoined((connectionId) => {
          console.log('User joined:', connectionId);
        });

        signalRService.onUserLeft((connectionId) => {
          console.log('User left:', connectionId);
        });
      } catch (error) {
        console.error('SignalR setup error:', error);
      }
    };

    setupSignalR();

    return () => {
      // Cleanup SignalR listeners khi unmount
      signalRService.removeAllListeners();
    };
  }, [currentUser, currentConversation]);

  // Load conversations
  const loadConversations = useCallback(async () => {
    setIsLoadingConversations(true);
    try {
      const data = await conversationApi.getAllConversations();
      setConversations(data.map(c => ({ ...c })));
    } catch (error) {
      console.error('Error loading conversations:', error);
    } finally {
      setIsLoadingConversations(false);
    }
  }, []);

  // Select conversation và load messages
  const selectConversation = useCallback(async (conversation: Conversation) => {
    // Leave conversation cũ
    if (currentConversation) {
      await signalRService.leaveConversation(currentConversation.id);
    }

    setCurrentConversation(conversation);
    setMessages([]);
    setIsLoadingMessages(true);

    try {
      // Join conversation mới qua SignalR
      await signalRService.joinConversation(conversation.id);

      // Load messages
      const msgs = await messageApi.getMessagesByConversation(conversation.id);
      setMessages(msgs);
    } catch (error) {
      console.error('Error selecting conversation:', error);
    } finally {
      setIsLoadingMessages(false);
    }
  }, [currentConversation]);

  // Tạo conversation mới
  const createConversation = useCallback(async (name?: string) => {
    try {
      const newConv = await conversationApi.createConversation({ name });
      setConversations((prev) => [newConv, ...prev]);
      await selectConversation(newConv);
    } catch (error) {
      console.error('Error creating conversation:', error);
      throw error;
    }
  }, [selectConversation]);

  // Gửi message
  const sendMessage = useCallback(async (
    content: string,
    messageType: number,
    fileUrl?: string,
    fileName?: string,
    fileSize?: number
  ) => {
    if (!currentUser || !currentConversation) {
      throw new Error('No user or conversation selected');
    }

    try {
      // Gửi message qua REST API
      const message = await messageApi.sendMessage({
        conversationId: currentConversation.id,
        senderId: currentUser.id,
        content,
        messageType,
        fileUrl,
        fileName,
        fileSize,
      });

      // Backend sẽ tự broadcast qua SignalR
      // Frontend chỉ cần listen ReceiveMessage event
      console.log('Message sent:', message);
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }, [currentUser, currentConversation]);

  // Add message to list (for manual updates if needed)
  const addMessageToList = useCallback((message: Message) => {
    setMessages((prev) => {
      if (prev.find((m) => m.id === message.id)) {
        return prev;
      }
      return [...prev, message];
    });
  }, []);

  return (
    <ChatContext.Provider
      value={{
        conversations,
        currentConversation,
        messages,
        isLoadingConversations,
        isLoadingMessages,
        loadConversations,
        selectConversation,
        createConversation,
        sendMessage,
        addMessageToList,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = (): ChatContextType => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within ChatProvider');
  }
  return context;
};
