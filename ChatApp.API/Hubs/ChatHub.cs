using ChatApp.BLL.DTOs;
using Microsoft.AspNetCore.SignalR;

namespace ChatApp.API.Hubs;

public class ChatHub : Hub
{
    /// <summary>
    /// Join a conversation room
    /// </summary>
    public async Task JoinConversation(string conversationId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, conversationId);
        await Clients.Group(conversationId).SendAsync("UserJoined", Context.ConnectionId);
    }

    /// <summary>
    /// Leave a conversation room
    /// </summary>
    public async Task LeaveConversation(string conversationId)
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, conversationId);
        await Clients.Group(conversationId).SendAsync("UserLeft", Context.ConnectionId);
    }

    /// <summary>
    /// Send real-time message to conversation
    /// </summary>
    public async Task SendMessageRealtime(MessageDto message)
    {
        await Clients.Group(message.ConversationId.ToString())
            .SendAsync("ReceiveMessage", message);
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        await base.OnDisconnectedAsync(exception);
    }
}
