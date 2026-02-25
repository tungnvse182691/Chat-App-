import React, { useState, useRef } from 'react';
import EmojiPicker, { EmojiClickData } from 'emoji-picker-react';
import { useChat } from '../contexts/ChatContext';
import { MessageType } from '../types';
import { uploadFileSimple, isImageFile, validateFileSize } from '../services/fileUpload';
import type { UploadProgress } from '../types';

const MessageInput: React.FC = () => {
  const { currentConversation, sendMessage } = useChat();
  const [content, setContent] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSendMessage = async () => {
    if (!content.trim() || !currentConversation || isSending) return;

    setIsSending(true);
    try {
      await sendMessage(content.trim(), MessageType.Text);
      setContent('');
    } catch (error) {
      console.error('Failed to send message:', error);
      alert('Failed to send message');
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleEmojiClick = (emojiData: EmojiClickData) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const emoji = emojiData.emoji;
    
    const newContent = content.substring(0, start) + emoji + content.substring(end);
    setContent(newContent);
    
    // Set cursor position after emoji
    setTimeout(() => {
      textarea.focus();
      const newPosition = start + emoji.length;
      textarea.setSelectionRange(newPosition, newPosition);
    }, 0);
    
    setShowEmojiPicker(false);
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentConversation) return;

    // Validate file size (max 2GB)
    if (!validateFileSize(file, 2048)) {
      alert('File size must be less than 2GB');
      return;
    }

    setIsSending(true);
    try {
      // Upload file với progress tracking (simple upload)
      const result = await uploadFileSimple(file, (progress) => {
        setUploadProgress(progress);
      });

      // Xác định message type
      const messageType = isImageFile(file) ? MessageType.Image : MessageType.File;

      // Gửi message với file URL
      await sendMessage(
        content.trim() || undefined,
        messageType,
        result.fileUrl,
        result.fileName,
        result.fileSize
      );

      setContent('');
      setUploadProgress(null);
    } catch (error) {
      console.error('Failed to upload file:', error);
      alert('Failed to upload file');
      setUploadProgress(null);
    } finally {
      setIsSending(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  if (!currentConversation) {
    return (
      <div className="p-4 bg-gray-50 text-center text-gray-500">
        Select a conversation to start chatting
      </div>
    );
  }

  return (
    <div className="p-6 bg-gradient-to-r from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-lg">
      {/* Upload progress */}
      {uploadProgress && (
        <div className="mb-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl shadow-md border border-blue-200 dark:border-blue-800">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">
              {uploadProgress.status === 'uploading' && 'Uploading...'}
              {uploadProgress.status === 'merging' && 'Processing...'}
              {uploadProgress.status === 'completed' && 'Completed!'}
              {uploadProgress.status === 'failed' && 'Failed!'}
            </span>
            <span className="text-sm text-gray-600">{uploadProgress.progress}%</span>
          </div>
          <div className="w-full bg-gray-300 dark:bg-gray-700 rounded-full h-2.5 shadow-inner">
            <div
              className="bg-gradient-to-r from-blue-500 to-indigo-600 h-2.5 rounded-full transition-all duration-300 shadow-md"
              style={{ width: `${uploadProgress.progress}%` }}
            ></div>
          </div>
          <p className="text-xs text-gray-500 mt-1">{uploadProgress.fileName}</p>
        </div>
      )}

      <div className="flex items-end space-x-3">
        {/* Emoji picker button */}
        <div className="relative">
          <button
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            disabled={isSending}
            className="p-3 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-110 shadow-sm"
            title="Add emoji"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </button>
          
          {/* Emoji picker popup */}
          {showEmojiPicker && (
            <div className="absolute bottom-12 left-0 z-50">
              <EmojiPicker onEmojiClick={handleEmojiClick} />
            </div>
          )}
        </div>

        {/* File upload button */}
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileSelect}
          className="hidden"
          disabled={isSending}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isSending}
          className="p-3 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-110 shadow-sm"
          title="Upload file or image"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
            />
          </svg>
        </button>

        {/* Text input */}
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type a message... (Shift+Enter for new line)"
          className="flex-1 px-5 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 shadow-sm transition-all duration-200"
          rows={1}
          disabled={isSending}
          style={{ minHeight: '48px', maxHeight: '120px' }}
        />

        {/* Send button */}
        <button
          onClick={handleSendMessage}
          disabled={!content.trim() || isSending}
          className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-2xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95"
        >
          {isSending ? (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
          ) : (
            'Send'
          )}
        </button>
      </div>
    </div>
  );
};

export default MessageInput;
