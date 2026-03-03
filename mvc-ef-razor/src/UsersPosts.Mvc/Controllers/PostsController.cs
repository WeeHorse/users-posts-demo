using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using UsersPosts.Mvc.Models;
using UsersPosts.Mvc.Services;

namespace UsersPosts.Mvc.Controllers;

public class PostsController : Controller
{
    private readonly PostService _posts;
    public PostsController(PostService posts) => _posts = posts;

    [HttpGet]
    public async Task<IActionResult> Index()
    {
        var posts = await _posts.ReadLatest();
        return View(posts);
    }

    [Authorize]
    [HttpGet]
    public IActionResult Create() => View();

    [Authorize]
    [HttpPost]
    public async Task<IActionResult> Create(PostCreateModel m)
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        await _posts.Create(userId, m.Title, m.Body ?? "");
        return RedirectToAction("Index");
    }
}
