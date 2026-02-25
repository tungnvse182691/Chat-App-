using Microsoft.AspNetCore.Http;

namespace ChatApp.BLL.Interfaces;

public interface IFileService
{
    Task<string> UploadFileAsync(IFormFile file);
    Task UploadChunkAsync(IFormFile chunk, string fileId, int chunkIndex);
    Task<string> MergeFileAsync(string fileId, string fileName, int totalChunks);
}
