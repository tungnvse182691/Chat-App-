namespace ChatApp.BLL.DTOs;

public class MergeFileDto
{
    public string FileId { get; set; } = string.Empty;
    public string FileName { get; set; } = string.Empty;
    public int TotalChunks { get; set; }
}
