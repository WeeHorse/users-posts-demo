using UsersPosts.Mvc.Entities;
using UsersPosts.Mvc.Repositories;

namespace UsersPosts.Mvc.Services;

public class PostService
{
    private readonly PostRepository _posts;
    public PostService(PostRepository posts) => _posts = posts;

    public Task<List<PostEntity>> ReadLatest() => _posts.ListLatest();

    public Task Create(Guid userId, string title, string body) =>
        _posts.Add(new PostEntity { UserId = userId, Title = title, Body = body });
}
