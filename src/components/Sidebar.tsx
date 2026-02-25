import React, { useState } from 'react';
import { useChat } from '../contexts/ChatContext';
import type { Conversation } from '../types';
import { formatRelativeTime } from '../utils/formatDate';

const Sidebar: React.FC = () => {
  const { conversations, currentConversation, isLoadingConversations, selectConversation, createConversation } = useChat();
  const [isCreating, setIsCreating] = useState(false);
  const [newConvName, setNewConvName] = useState('');

  const handleCreateConversation = async () => {
    if (isCreating) {
      // Submit
      try {
        await createConversation(newConvName.trim() || undefined);
        setNewConvName('');
        setIsCreating(false);
      } catch (error) {
        alert('Failed to create conversation');
      }
    } else {
      // Show input
      setIsCreating(true);
    }
  };

  const handleCancel = () => {
    setIsCreating(false);
    setNewConvName('');
  };

  return (
    <div className="w-80 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col h-full shadow-xl">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-4">Conversations</h2>
        
        {/* New Conversation Button */}
        {!isCreating ? (
          <button
            onClick={handleCreateConversation}
            className="w-full px-5 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95"
          >
            + New Conversation
          </button>
        ) : (
          <div className="space-y-2">
            <input
              type="text"
              value={newConvName}
              onChange={(e) => setNewConvName(e.target.value)}
              placeholder="Conversation name (optional)"
              className="w-full px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 shadow-sm"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateConversation();
                if (e.key === 'Escape') handleCancel();
              }}
            />
            <div className="flex space-x-2">
              <button
                onClick={handleCreateConversation}
                className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 text-sm font-semibold shadow-md hover:shadow-lg transform hover:scale-105"
              >
                Create
              </button>
              <button
                onClick={handleCancel}
                className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-all duration-200 text-sm font-semibold shadow-md"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        {isLoadingConversations ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : conversations.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            No conversations yet. Create one to start chatting!
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {conversations.map((conv) => (
              <ConversationItem
                key={conv.id}
                conversation={conv}
                isActive={currentConversation?.id === conv.id}
                onClick={() => selectConversation(conv)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface ConversationItemProps {
  conversation: Conversation;
  isActive: boolean;
  onClick: () => void;
}

const ConversationItem: React.FC<ConversationItemProps> = ({ conversation, isActive, onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`p-5 cursor-pointer transition-all duration-200 ${
        isActive 
          ? 'bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900/40 dark:to-indigo-900/40 border-l-4 border-blue-600 shadow-md' 
          : 'hover:bg-gray-100 dark:hover:bg-gray-800/50 border-l-4 border-transparent hover:border-gray-300 dark:hover:border-gray-600'
      }`}
    >
      <div className="flex items-center justify-between">
        <h3 className={`font-bold truncate ${isActive ? 'text-blue-900 dark:text-blue-100' : 'text-gray-900 dark:text-gray-100'}`}>
          {conversation.name || `Conversation ${conversation.id.substring(0, 8)}`}
        </h3>
      </div>
      <p className={`text-xs mt-1 ${isActive ? 'text-blue-700 dark:text-blue-300' : 'text-gray-500 dark:text-gray-400'}`}>
        {formatRelativeTime(conversation.createdAt)}
      </p>
    </div>
  );
};

export default Sidebar;
