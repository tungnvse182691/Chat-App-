import { fileApi } from './api';
import type { MergeFileResponse, UploadProgress } from '../types';

const CHUNK_SIZE = 5 * 1024 * 1024; // 5MB (faster for large files)

/**
 * Generate unique file ID (UUID v4)
 */
export const generateFileId = (): string => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

/**
 * Upload file trực tiếp (simple upload - không chunk)
 */
export const uploadFileSimple = async (
  file: File,
  onProgress?: (progress: UploadProgress) => void
): Promise<MergeFileResponse> => {
  const fileId = generateFileId();

  try {
    // Update progress - uploading
    if (onProgress) {
      onProgress({
        fileId,
        fileName: file.name,
        progress: 50,
        status: 'uploading',
      });
    }

    // Upload file
    const result = await fileApi.uploadFile(file);

    // Update progress - completed
    if (onProgress) {
      onProgress({
        fileId,
        fileName: file.name,
        progress: 100,
        status: 'completed',
      });
    }

    return {
      fileUrl: result.fileUrl,
      fileName: result.fileName,
      fileSize: result.fileSize,
    };
  } catch (error) {
    // Update progress - failed
    if (onProgress) {
      onProgress({
        fileId,
        fileName: file.name,
        progress: 0,
        status: 'failed',
      });
    }
    throw error;
  }
};

/**
 * Chunk một file thành các parts nhỏ
 */
export const chunkFile = (file: File): Blob[] => {
  const chunks: Blob[] = [];
  let offset = 0;

  while (offset < file.size) {
    const chunk = file.slice(offset, offset + CHUNK_SIZE);
    chunks.push(chunk);
    offset += CHUNK_SIZE;
  }

  return chunks;
};

/**
 * Upload file với chunking và progress tracking
 */
export const uploadFileWithChunks = async (
  file: File,
  onProgress?: (progress: UploadProgress) => void
): Promise<MergeFileResponse> => {
  const fileId = generateFileId();
  const chunks = chunkFile(file);
  const totalChunks = chunks.length;

  try {
    // Upload từng chunk
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      
      // Update progress - uploading
      if (onProgress) {
        onProgress({
          fileId,
          fileName: file.name,
          progress: Math.round(((i + 1) / totalChunks) * 90), // 0-90% cho upload
          status: 'uploading',
        });
      }

      // Upload chunk
      await fileApi.uploadChunk(fileId, i, totalChunks, chunk);
    }

    // Update progress - merging
    if (onProgress) {
      onProgress({
        fileId,
        fileName: file.name,
        progress: 95,
        status: 'merging',
      });
    }

    // Merge chunks
    const mergeResult = await fileApi.mergeChunks({
      fileId,
      fileName: file.name,
      totalChunks,
    });

    // Update progress - completed
    if (onProgress) {
      onProgress({
        fileId,
        fileName: file.name,
        progress: 100,
        status: 'completed',
      });
    }

    return mergeResult;
  } catch (error) {
    // Update progress - failed
    if (onProgress) {
      onProgress({
        fileId,
        fileName: file.name,
        progress: 0,
        status: 'failed',
      });
    }
    throw error;
  }
};

/**
 * Check if file is an image
 */
export const isImageFile = (file: File): boolean => {
  return file.type.startsWith('image/');
};

/**
 * Get file extension
 */
export const getFileExtension = (fileName: string): string => {
  const parts = fileName.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
};

/**
 * Validate file size (max 2GB)
 */
export const validateFileSize = (file: File, maxSizeMB = 2048): boolean => {
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  return file.size <= maxSizeBytes;
};
