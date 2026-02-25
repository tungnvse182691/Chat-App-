# 🔴 BACKEND FIX REQUIRED - CORS for Static Files

## 📋 Issue:
CORS error when downloading files from `/uploads/` folder.

## ❌ Error:
```
Access to fetch at 'http://localhost:5000/uploads/...' from origin 'http://localhost:5174' 
has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present.
```

## ✅ SOLUTION 1: Enable CORS for Static Files

### Step 1: Update `Program.cs`

**IMPORTANT:** `UseCors()` must be placed **BEFORE** `UseStaticFiles()`

```csharp
var builder = WebApplication.CreateBuilder(args);

// Add CORS policy
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// Other services...
builder.Services.AddControllers();
builder.Services.AddSignalR();
// ...

var app = builder.Build();

// Configure middleware pipeline
// ⚠️ ORDER MATTERS!

app.UseCors("AllowAll");        // 1️⃣ CORS - MUST BE FIRST
app.UseStaticFiles();            // 2️⃣ Static Files - AFTER CORS
app.UseRouting();                // 3️⃣ Routing
app.UseAuthorization();          // 4️⃣ Authorization

app.MapControllers();
app.MapHub<ChatHub>("/chatHub");

app.Run();
```

### Step 2: Verify CORS is working

After fixing, test:
1. Upload an image/file from Frontend
2. Click download button
3. File should download without CORS error

## 🎯 Expected Result:

✅ Static files in `/uploads/` will have CORS headers
✅ Frontend can download files without CORS error
✅ Images display correctly
✅ File download works

## 📝 Status:
- [ ] Backend fix applied
- [ ] Tested and verified
- [ ] Production deployment

---
**Priority:** 🔴 HIGH  
**Assigned to:** Backend Team  
**Created:** 2026-02-13
