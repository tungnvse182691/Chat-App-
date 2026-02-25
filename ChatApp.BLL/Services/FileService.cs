using ChatApp.BLL.Interfaces;
using Microsoft.AspNetCore.Http;

namespace ChatApp.BLL.Services;

public class FileService : IFileService
{
    private readonly string _tempPath;
    private readonly string _uploadPath;

    /// <summary>
    /// webRootPath: truyền từ IWebHostEnvironment.WebRootPath (wwwroot)
    /// </summary>
    public FileService(string webRootPath)
    {
        _tempPath   = Path.Combine(webRootPath, "temp");
        _uploadPath = Path.Combine(webRootPath, "uploads");

        Directory.CreateDirectory(_tempPath);
        Directory.CreateDirectory(_uploadPath);
    }

    public async Task<string> UploadFileAsync(IFormFile file)
    {
        // Sanitize filename
        var safeFileName = Path.GetFileName(file.FileName);
        var finalFilePath = Path.Combine(_uploadPath, safeFileName);

        // Save file directly
        using (var fileStream = new FileStream(finalFilePath, FileMode.Create, FileAccess.Write, FileShare.None, 8192, useAsync: true))
        {
            await file.CopyToAsync(fileStream);
        }

        // Return relative URL (encode to handle special chars like #, emoji, spaces)
        return $"/uploads/{Uri.EscapeDataString(safeFileName)}";
    }

    public async Task UploadChunkAsync(IFormFile chunk, string fileId, int chunkIndex)
    {
        // Create folder for this file's chunks using fileId
        var chunkFolder = Path.Combine(_tempPath, fileId);
        if (!Directory.Exists(chunkFolder))
            Directory.CreateDirectory(chunkFolder);

        // KEY FIX: Copy IFormFile into a byte[] FIRST — this fully reads and releases
        // ASP.NET Core's internal temp file handle before we touch disk.
        // If we write directly from IFormFile stream to disk, ASP.NET's request cleanup
        // can keep the OS-level handle alive after the HTTP response is sent, causing
        // "file is being used by another process" when merge tries to read it.
        byte[] data;
        using (var ms = new MemoryStream((int)chunk.Length))
        {
            await chunk.CopyToAsync(ms);
            data = ms.ToArray();
        }

        // Now write the fully-buffered bytes to disk — no ASP.NET handle involved
        var chunkPath = Path.Combine(chunkFolder, $"chunk_{chunkIndex}");
        await File.WriteAllBytesAsync(chunkPath, data);
    }

    public async Task<string> MergeFileAsync(string fileId, string fileName, int totalChunks)
    {
        var safeFileName  = Path.GetFileName(fileName);
        var chunkFolder   = Path.Combine(_tempPath, fileId);
        var finalFilePath = Path.Combine(_uploadPath, safeFileName);

        if (!Directory.Exists(chunkFolder))
            throw new DirectoryNotFoundException($"Chunk folder not found for fileId={fileId}. Upload chunks first.");

        // Give the OS time to fully release file handles from the upload requests
        await Task.Delay(500);

        // Force GC to release any lingering FileStream handles from ASP.NET request processing
        GC.Collect();
        GC.WaitForPendingFinalizers();

        // Merge all chunks — stream with 256KB buffer (efficient for large files >= 1GB)
        const int bufferSize = 256 * 1024;
        using (var finalFileStream = new FileStream(finalFilePath, FileMode.Create, FileAccess.Write,
                                                    FileShare.None, bufferSize, useAsync: true))
        {
            for (int i = 0; i < totalChunks; i++)
            {
                var chunkPath = Path.Combine(chunkFolder, $"chunk_{i}");

                if (!File.Exists(chunkPath))
                    throw new FileNotFoundException($"Chunk {i} not found in folder {chunkFolder}");

                // Retry opening each chunk up to 10 times with exponential backoff.
                // Windows Defender or OS flush can hold the file locked for several seconds
                // after the upload HTTP response was already sent.
                FileStream? chunkStream = null;
                IOException? lastEx = null;
                for (int attempt = 0; attempt < 10; attempt++)
                {
                    try
                    {
                        // FileShare.ReadWrite — lets us read even if Defender/AV has it open
                        chunkStream = new FileStream(chunkPath, FileMode.Open, FileAccess.Read,
                                                     FileShare.ReadWrite, bufferSize, useAsync: true);
                        lastEx = null;
                        break;
                    }
                    catch (IOException ex)
                    {
                        lastEx = ex;
                        if (attempt < 9)
                            await Task.Delay(300 * (attempt + 1)); // 300ms … 3000ms
                    }
                }

                if (chunkStream == null)
                    throw new IOException($"Cannot open chunk_{i} after 10 retries: {lastEx?.Message}");

                using (chunkStream)
                {
                    await chunkStream.CopyToAsync(finalFileStream);
                }
            }

            await finalFileStream.FlushAsync();
        }

        // Clean up temp chunks
        if (Directory.Exists(chunkFolder))
            Directory.Delete(chunkFolder, true);

        return $"/uploads/{Uri.EscapeDataString(safeFileName)}";
    }
}
