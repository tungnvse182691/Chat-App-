using ChatApp.BLL.DTOs;
using ChatApp.BLL.Interfaces;
using ChatApp.API.Hubs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;

namespace ChatApp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MessageController : ControllerBase
{
    private readonly IMessageService _messageService;
    private readonly IHubContext<ChatHub> _hubContext;

    public MessageController(IMessageService messageService, IHubContext<ChatHub> hubContext)
    {
        _messageService = messageService;
        _hubContext = hubContext;
    }

    [HttpPost]
    public async Task<IActionResult> SendMessage([FromBody] CreateMessageDto dto)
    {
        var message = await _messageService.SendMessageAsync(dto);

        // Broadcast to SignalR clients
        await _hubContext.Clients.Group(dto.ConversationId.ToString())
            .SendAsync("ReceiveMessage", message);

        return Ok(message);
    }

    [HttpGet("{conversationId}")]
    public async Task<IActionResult> GetMessages(Guid conversationId)
    {
        var messages = await _messageService.GetMessagesByConversationAsync(conversationId);
        return Ok(messages);
    }
}
