using ChatApp.BLL.DTOs;
using ChatApp.DAL.Entities;

namespace ChatApp.BLL.Interfaces;

public interface IMessageService
{
    Task<MessageDto> SendMessageAsync(CreateMessageDto dto);
    Task<List<MessageDto>> GetMessagesByConversationAsync(Guid conversationId);
}
