using UsersPosts.Api.Infra;
using UsersPosts.Api.UseCases;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddSingleton<Db>();
builder.Services.AddScoped<UserStore>();
builder.Services.AddScoped<PostStore>();

builder.Services.AddScoped<RegisterUser>();
builder.Services.AddScoped<LoginUser>();
builder.Services.AddScoped<CreatePost>();
builder.Services.AddScoped<ReadPosts>();

builder.Services.AddCors(o =>
{
    o.AddDefaultPolicy(p => p
        .WithOrigins("http://localhost:5173")
        .AllowAnyHeader()
        .AllowAnyMethod());
});

var app = builder.Build();
app.UseCors();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<Db>();
    await Schema.EnsureCreated(db);
}

Guid? GetUserId(HttpContext ctx)
{
    var h = ctx.Request.Headers.Authorization.ToString();
    if (h.StartsWith("User ", StringComparison.OrdinalIgnoreCase) &&
        Guid.TryParse(h["User ".Length..], out var id))
        return id;

    return null;
}

app.MapPost("/api/register", async (RegisterCmd cmd, RegisterUser uc) =>
{
    await uc.Handle(cmd);
    return Results.Created("/api/login", null);
});

app.MapPost("/api/login", async (LoginCmd cmd, LoginUser uc) =>
{
    var user = await uc.Handle(cmd);
    return Results.Ok(new { token = $"User {user.Id}", email = user.Email });
});

app.MapPost("/api/logout", () => Results.Ok());

app.MapPost("/api/posts", async (HttpContext ctx, CreatePostCmd cmd, CreatePost uc) =>
{
    var userId = GetUserId(ctx);
    if (userId is null) return Results.Unauthorized();

    await uc.Handle(userId.Value, cmd);
    return Results.Created("/api/posts", null);
});

app.MapGet("/api/posts", async (ReadPosts uc) =>
{
    var posts = await uc.Handle();
    return Results.Ok(posts);
});

app.Run();
