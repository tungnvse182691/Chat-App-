using ChatApp.DAL.Data;
using ChatApp.DAL.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ChatApp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UserController : ControllerBase
{
    private readonly ChatDbContext _context;

    public UserController(ChatDbContext context)
    {
        _context = context;
    }

    [HttpPost]
    public async Task<IActionResult> CreateUser([FromBody] CreateUserRequest request)
    {
        // Upsert: nếu username đã tồn tại thì trả về user cũ, tránh tạo duplicate
        var existing = await _context.Users
            .FirstOrDefaultAsync(u => u.Username == request.Username);
        if (existing != null)
            return Ok(existing);

        var user = new User
        {
            Id = Guid.NewGuid(),
            Username = request.Username,
            AvatarUrl = request.AvatarUrl,
            CreatedAt = DateTime.UtcNow
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        return Ok(user);
    }

    [HttpGet]
    public async Task<IActionResult> GetAllUsers()
    {
        var users = await _context.Users.ToListAsync();
        return Ok(users);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetUser(Guid id)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null)
            return NotFound();

        return Ok(user);
    }
}

public class CreateUserRequest
{
    public string Username { get; set; } = string.Empty;
    public string? AvatarUrl { get; set; }
}
