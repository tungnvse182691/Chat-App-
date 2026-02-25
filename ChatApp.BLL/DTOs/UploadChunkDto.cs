using Microsoft.AspNetCore.Http;

namespace ChatApp.BLL.DTOs;

public class UploadChunkDto
{
    public IFormFile File { get; set; } = null!;
    public string FileId { get; set; } = string.Empty;
    public int ChunkIndex { get; set; }
    public int TotalChunks { get; set; }
}
