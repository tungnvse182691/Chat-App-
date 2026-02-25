using ChatApp.BLL.DTOs;
using ChatApp.BLL.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace ChatApp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class FileController : ControllerBase
{
    private readonly IFileService _fileService;
    private readonly IWebHostEnvironment _env;

    public FileController(IFileService fileService, IWebHostEnvironment env)
    {
        _fileService = fileService;
        _env         = env;
    }

    [HttpPost("upload")]
    [DisableRequestSizeLimit]
    public async Task<IActionResult> UploadFile([FromForm] IFormFile file)
    {
        if (file == null || file.Length == 0)
            return BadRequest(new { error = "File is empty or null" });

        try
        {
            var fileUrl = await _fileService.UploadFileAsync(file);
            return Ok(new { 
                fileUrl, 
                fileName = file.FileName, 
                fileSize = file.Length 
            });
        }
        catch (Exception ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpPost("upload-chunk")]
    [DisableRequestSizeLimit]
    public async Task<IActionResult> UploadChunk([FromForm] UploadChunkDto dto)
    {
        // Log để debug
        Console.WriteLine($"=== Upload Chunk Request ===");
        Console.WriteLine($"File: {dto.File?.FileName ?? "NULL"}, Size: {dto.File?.Length ?? 0}");
        Console.WriteLine($"FileId: {dto.FileId ?? "NULL"}");
        Console.WriteLine($"ChunkIndex: {dto.ChunkIndex}/{dto.TotalChunks}");
        
        if (dto.File == null || dto.File.Length == 0)
            return BadRequest(new { error = "File chunk is empty or null" });

        if (string.IsNullOrEmpty(dto.FileId))
            return BadRequest(new { error = "FileId is required" });

        await _fileService.UploadChunkAsync(dto.File, dto.FileId, dto.ChunkIndex);

        return Ok(new { message = "Chunk uploaded successfully", chunkIndex = dto.ChunkIndex });
    }

    [HttpPost("merge")]
    public async Task<IActionResult> MergeFile([FromBody] MergeFileDto dto)
    {
        try
        {
            var fileUrl      = await _fileService.MergeFileAsync(dto.FileId, dto.FileName, dto.TotalChunks);
            var safeFileName = Path.GetFileName(dto.FileName);
            var finalPath    = Path.Combine(_env.WebRootPath, "uploads", safeFileName);
            var fileSize     = new FileInfo(finalPath).Length;
            return Ok(new { fileUrl, fileName = dto.FileName, fileSize });
        }
        catch (Exception ex)
        {
            // Return full exception message so frontend can show what went wrong
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpGet("verify-chunks")]
    public IActionResult VerifyChunks([FromQuery] string fileId, [FromQuery] int totalChunks)
    {
        var chunkFolder = Path.Combine(_env.WebRootPath, "temp", fileId);
        if (!Directory.Exists(chunkFolder))
            return BadRequest(new { error = $"Chunk folder not found for fileId={fileId}" });

        var missing = new List<int>();
        for (int i = 0; i < totalChunks; i++)
        {
            if (!System.IO.File.Exists(Path.Combine(chunkFolder, $"chunk_{i}")))
                missing.Add(i);
        }

        if (missing.Count > 0)
            return BadRequest(new { error = $"Missing chunks: {string.Join(", ", missing)}", missing });

        return Ok(new { ok = true, totalChunks });
    }

    [HttpGet("download/{fileName}")]
    public IActionResult DownloadFile(string fileName)
    {
        var uploadsPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
        var filePath = Path.Combine(uploadsPath, fileName);

        if (!System.IO.File.Exists(filePath))
            return NotFound(new { error = "File not found" });

        // Security: chỉ cho phép file nằm trong uploads folder
        var fullUploadsPath = Path.GetFullPath(uploadsPath);
        var fullFilePath = Path.GetFullPath(filePath);
        if (!fullFilePath.StartsWith(fullUploadsPath))
            return BadRequest(new { error = "Invalid file path" });

        var contentType = GetContentType(fileName);
        var encodedFileName = Uri.EscapeDataString(fileName);

        Response.Headers["Content-Disposition"] = $"attachment; filename*=UTF-8''{encodedFileName}";
        // Stream file từ disk, không load vào RAM — an toàn với file lớn >= 1GB
        return PhysicalFile(fullFilePath, contentType, enableRangeProcessing: true);
    }

    private static string GetContentType(string fileName)
    {
        var ext = Path.GetExtension(fileName).ToLowerInvariant();
        return ext switch
        {
            ".pdf"  => "application/pdf",
            ".doc"  => "application/msword",
            ".docx" => "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            ".xls"  => "application/vnd.ms-excel",
            ".xlsx" => "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            ".zip"  => "application/zip",
            ".rar"  => "application/x-rar-compressed",
            ".txt"  => "text/plain",
            ".mp4"  => "video/mp4",
            ".mp3"  => "audio/mpeg",
            ".jpg" or ".jpeg" => "image/jpeg",
            ".png"  => "image/png",
            ".gif"  => "image/gif",
            ".webp" => "image/webp",
            ".svg"  => "image/svg+xml",
            _       => "application/octet-stream",
        };
    }
}
