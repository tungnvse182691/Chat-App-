import React, { useState } from 'react';
import type { Message } from '../types';
import { MessageType } from '../types';
import { useAuth, getAvatarFromCache } from '../contexts/AuthContext';
import { formatTime } from '../utils/formatDate';
import { formatFileSize, getFileIcon, getInitials, getAvatarColor } from '../utils/fileHelpers';
import ImageModal from './ImageModal';

interface MessageItemProps {
  message: Message;
}

const MessageItem: React.FC<MessageItemProps> = ({ message }) => {
  const { currentUser } = useAuth();
  const isOwnMessage = currentUser?.id === message.senderId;
  const [showImageModal, setShowImageModal] = useState(false);

  // Lấy avatar: ưu tiên currentUser nếu là tin của mình, còn lại tra cache chung
  const senderAvatar = isOwnMessage
    ? (currentUser?.avatarUrl ?? getAvatarFromCache(message.senderId))
    : getAvatarFromCache(message.senderId);

  return (
    <div className={`flex items-start space-x-3 mb-6 animate-fadeIn ${isOwnMessage ? 'flex-row-reverse space-x-reverse' : ''}`}>
      {/* Avatar */}
      {senderAvatar ? (
        <img
          src={senderAvatar}
          alt={message.senderUsername}
          className="w-10 h-10 rounded-full object-cover flex-shrink-0 shadow-lg transform transition-transform hover:scale-110"
        />
      ) : (
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 shadow-lg transform transition-transform hover:scale-110 ${getAvatarColor(
            message.senderUsername
          )}`}
        >
          {getInitials(message.senderUsername)}
        </div>
      )}

      {/* Message content */}
      <div className={`flex flex-col max-w-lg ${isOwnMessage ? 'items-end' : 'items-start'}`}>
        {/* Sender name and time */}
        <div className={`flex items-center space-x-2 mb-2 ${isOwnMessage ? 'flex-row-reverse space-x-reverse' : ''}`}>
          <span className="text-sm font-bold text-gray-800 dark:text-gray-200">{message.senderUsername}</span>
          <span className="text-xs text-gray-500 dark:text-gray-400">{formatTime(message.createdAt)}</span>
        </div>

        {/* Message bubble */}
        <div
          className={`px-5 py-3 rounded-2xl shadow-md transition-all duration-200 hover:shadow-lg ${
            isOwnMessage 
              ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white' 
              : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700'
          }`}
        >
          {message.messageType === MessageType.Text && (
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          )}

          {message.messageType === MessageType.Image && message.fileUrl && (
            <>
              <div className="space-y-3">
                <div className="relative group rounded-xl overflow-hidden shadow-lg">
                  <img
                    src={`${import.meta.env.VITE_API_URL ?? 'http://localhost:5000'}${message.fileUrl}`}
                    alt={message.fileName || 'Image'}
                    className="max-w-md max-h-96 rounded-xl object-cover cursor-pointer transform transition-all duration-300 hover:scale-105"
                    onClick={() => setShowImageModal(true)}
                  />
                  {/* Quick download button overlay */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowImageModal(true);
                    }}
                    className="absolute bottom-2 right-2 p-2 bg-black bg-opacity-50 rounded-full hover:bg-opacity-70 transition-opacity opacity-0 group-hover:opacity-100"
                    title="View & Download"
                  >
                    <svg
                      className="w-5 h-5 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"
                      />
                    </svg>
                  </button>
                </div>
                {message.content && <p className="whitespace-pre-wrap break-words mt-2">{message.content}</p>}
              </div>

              {/* Image Modal */}
              {showImageModal && (
                <ImageModal
                  imageUrl={message.fileUrl}
                  fileName={message.fileName}
                  onClose={() => setShowImageModal(false)}
                />
              )}
            </>
          )}

          {message.messageType === MessageType.File && message.fileUrl && (
            <div className="space-y-2">
              <a
                href={`${import.meta.env.VITE_API_URL ?? 'http://localhost:5000'}/api/file/download/${encodeURIComponent(message.fileName || '')}`}
                className={`w-full flex items-center space-x-4 p-4 rounded-xl transition-all duration-200 cursor-pointer shadow-md hover:shadow-lg transform hover:-translate-y-1 ${
                  isOwnMessage 
                    ? 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800' 
                    : 'bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700'
                }`}
              >
                <span className="text-2xl">{getFileIcon(message.fileName || '')}</span>
                <div className="flex-1 min-w-0 text-left">
                  <p className={`font-medium truncate ${isOwnMessage ? 'text-white' : 'text-gray-900'}`}>
                    {message.fileName}
                  </p>
                  <p className={`text-sm ${isOwnMessage ? 'text-blue-200' : 'text-gray-500'}`}>
                    {message.fileSize ? formatFileSize(message.fileSize) : 'Unknown size'}
                  </p>
                </div>
                <svg
                  className={`w-5 h-5 flex-shrink-0 ${isOwnMessage ? 'text-white' : 'text-gray-400'}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
              </a>
              {message.content && <p className="whitespace-pre-wrap break-words mt-2">{message.content}</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageItem;
