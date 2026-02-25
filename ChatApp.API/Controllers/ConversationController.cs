using ChatApp.DAL.Data;
using ChatApp.DAL.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ChatApp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ConversationController : ControllerBase
{
    private readonly ChatDbContext _context;

    public ConversationController(ChatDbContext context)
    {
        _context = context;
    }

    [HttpPost]
    public async Task<IActionResult> CreateConversation([FromBody] CreateConversationRequest request)
    {
        var conversation = new Conversation
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            CreatedAt = DateTime.UtcNow
        };

        _context.Conversations.Add(conversation);
        await _context.SaveChangesAsync();

        return Ok(conversation);
    }

    [HttpGet]
    public async Task<IActionResult> GetAllConversations()
    {
        var conversations = await _context.Conversations.ToListAsync();
        return Ok(conversations);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetConversation(Guid id)
    {
        var conversation = await _context.Conversations.FindAsync(id);
        if (conversation == null)
            return NotFound();

        return Ok(conversation);
    }
}

public class CreateConversationRequest
{
    public string? Name { get; set; }
}
