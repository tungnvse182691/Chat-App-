using ChatApp.BLL.DTOs;
using ChatApp.BLL.Interfaces;
using ChatApp.DAL.Data;
using ChatApp.DAL.Entities;
using Microsoft.EntityFrameworkCore;

namespace ChatApp.BLL.Services;

public class MessageService : IMessageService
{
    private readonly ChatDbContext _context;

    public MessageService(ChatDbContext context)
    {
        _context = context;
    }

    public async Task<MessageDto> SendMessageAsync(CreateMessageDto dto)
    {
        var message = new Message
        {
            Id = Guid.NewGuid(),
            ConversationId = dto.ConversationId,
            SenderId = dto.SenderId,
            Content = dto.Content,
            MessageType = dto.MessageType,
            FileUrl = dto.FileUrl,
            FileName = dto.FileName,
            FileSize = dto.FileSize,
            CreatedAt = DateTime.UtcNow
        };

        _context.Messages.Add(message);
        await _context.SaveChangesAsync();

        // Load sender information
        var messageWithSender = await _context.Messages
            .Include(m => m.Sender)
            .FirstOrDefaultAsync(m => m.Id == message.Id);

        return MapToDto(messageWithSender!);
    }

    public async Task<List<MessageDto>> GetMessagesByConversationAsync(Guid conversationId)
    {
        var messages = await _context.Messages
            .Include(m => m.Sender)
            .Where(m => m.ConversationId == conversationId)
            .OrderBy(m => m.CreatedAt)
            .ToListAsync();

        return messages.Select(MapToDto).ToList();
    }

    private MessageDto MapToDto(Message message)
    {
        return new MessageDto
        {
            Id = message.Id,
            ConversationId = message.ConversationId,
            SenderId = message.SenderId,
            SenderUsername = message.Sender?.Username ?? string.Empty,
            Content = message.Content,
            MessageType = message.MessageType,
            FileUrl = message.FileUrl,
            FileName = message.FileName,
            FileSize = message.FileSize,
            // SpecifyKind = Utc để System.Text.Json serialize ra "...Z" suffix
            // Tránh JavaScript parse sai múi giờ (thiếu Z → JS coi là local time thay vì UTC)
            CreatedAt = DateTime.SpecifyKind(message.CreatedAt, DateTimeKind.Utc)
        };
    }
}
