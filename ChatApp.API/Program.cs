using ChatApp.API.Hubs;
using ChatApp.BLL.Interfaces;
using ChatApp.BLL.Services;
using ChatApp.DAL.Data;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Configure Kestrel — no size limit
builder.WebHost.ConfigureKestrel(serverOptions =>
{
    serverOptions.Limits.MaxRequestBodySize = null; // unlimited
    serverOptions.Limits.RequestHeadersTimeout = TimeSpan.FromMinutes(60);
    serverOptions.Limits.KeepAliveTimeout = TimeSpan.FromMinutes(60);
});

// Configure FormOptions — no size limit
builder.Services.Configure<Microsoft.AspNetCore.Http.Features.FormOptions>(options =>
{
    options.MultipartBodyLengthLimit = long.MaxValue; // unlimited
    options.ValueLengthLimit = int.MaxValue;
    options.MultipartHeadersLengthLimit = int.MaxValue;
});

// Add services to the container
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Database configuration with MySQL
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection") 
    ?? "server=localhost;database=chatapp;user=root;password=12345;";

builder.Services.AddDbContext<ChatDbContext>(options =>
{
    var serverVersion = ServerVersion.AutoDetect(connectionString);
    options.UseMySql(connectionString, serverVersion, mySqlOptions =>
    {
        mySqlOptions.EnableRetryOnFailure();
    });
});

// Dependency Injection - Services
builder.Services.AddScoped<IMessageService, MessageService>();
// FileService nhận webRootPath từ IWebHostEnvironment để không phụ thuộc CWD
builder.Services.AddSingleton<IFileService>(sp =>
{
    var env = sp.GetRequiredService<IWebHostEnvironment>();
    return new FileService(env.WebRootPath);
});

// SignalR
builder.Services.AddSignalR();

// CORS - Allow frontend
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.SetIsOriginAllowed(origin => true) // Allow any origin for LAN access
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Comment out HTTPS redirection in development to avoid CORS preflight issues
// app.UseHttpsRedirection();

// ⚠️ QUAN TRỌNG: CORS phải đứng TRƯỚC UseStaticFiles() để static files có CORS headers
app.UseCors("AllowFrontend");

// Enable static files (wwwroot) - Đặt SAU UseCors()
// Force no-cache for HTML files so browsers always get latest version
app.UseStaticFiles(new StaticFileOptions
{
    OnPrepareResponse = ctx =>
    {
        var path = ctx.File.Name;
        if (path.EndsWith(".html", StringComparison.OrdinalIgnoreCase))
        {
            ctx.Context.Response.Headers["Cache-Control"] = "no-cache, no-store, must-revalidate";
            ctx.Context.Response.Headers["Pragma"]        = "no-cache";
            ctx.Context.Response.Headers["Expires"]       = "0";
        }
    }
});

app.UseAuthorization();

// Map Controllers
app.MapControllers();

// Map SignalR Hub
app.MapHub<ChatHub>("/chatHub");

app.Run();
