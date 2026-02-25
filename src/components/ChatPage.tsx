import React, { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useChat } from '../contexts/ChatContext';
import Sidebar from '../components/Sidebar';
import ChatArea from '../components/ChatArea';
import UserPanel from '../components/UserPanel';

const ChatPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { loadConversations } = useChat();

  // Load conversations khi vào trang
  useEffect(() => {
    if (currentUser) {
      loadConversations();
    }
  }, [currentUser, loadConversations]);

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* Top bar with user panel */}
      <UserPanel />

      {/* Main chat area */}
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        <ChatArea />
      </div>
    </div>
  );
};

export default ChatPage;
