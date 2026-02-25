/**
 * Format file size thành human-readable string (e.g., "1.5 MB")
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

/**
 * Get file icon class based on extension
 */
export const getFileIcon = (fileName: string): string => {
  const ext = fileName.split('.').pop()?.toLowerCase() || '';

  const iconMap: Record<string, string> = {
    // Documents
    pdf: '📄',
    doc: '📝',
    docx: '📝',
    txt: '📝',
    
    // Spreadsheets
    xls: '📊',
    xlsx: '📊',
    csv: '📊',
    
    // Presentations
    ppt: '📽️',
    pptx: '📽️',
    
    // Archives
    zip: '🗜️',
    rar: '🗜️',
    '7z': '🗜️',
    
    // Code
    js: '💻',
    ts: '💻',
    jsx: '💻',
    tsx: '💻',
    html: '💻',
    css: '💻',
    json: '💻',
    
    // Images (fallback, usually displayed as preview)
    jpg: '🖼️',
    jpeg: '🖼️',
    png: '🖼️',
    gif: '🖼️',
    svg: '🖼️',
    
    // Video
    mp4: '🎥',
    avi: '🎥',
    mov: '🎥',
    
    // Audio
    mp3: '🎵',
    wav: '🎵',
  };

  return iconMap[ext] || '📎';
};

/**
 * Generate random avatar color based on username
 */
export const getAvatarColor = (username: string): string => {
  const colors = [
    'bg-red-500',
    'bg-blue-500',
    'bg-green-500',
    'bg-yellow-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-indigo-500',
    'bg-teal-500',
  ];

  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  }

  return colors[Math.abs(hash) % colors.length];
};

/**
 * Get initials from username (max 2 characters)
 */
export const getInitials = (username: string): string => {
  const parts = username.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return username.substring(0, 2).toUpperCase();
};
