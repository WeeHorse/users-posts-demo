using Microsoft.EntityFrameworkCore;
using UsersPosts.Mvc.Data;
using UsersPosts.Mvc.Entities;

namespace UsersPosts.Mvc.Repositories;

public class PostRepository
{
    private readonly AppDbContext _db;
    public PostRepository(AppDbContext db) => _db = db;

    public async Task Add(PostEntity post)
    {
        _db.Posts.Add(post);
        await _db.SaveChangesAsync();
    }

    public Task<List<PostEntity>> ListLatest(int take = 50) =>
        _db.Posts.Include(p => p.User)
                 .OrderByDescending(p => p.CreatedAt)
                 .Take(take)
                 .ToListAsync();
}
