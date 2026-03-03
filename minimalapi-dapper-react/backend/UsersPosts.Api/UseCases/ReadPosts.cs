using UsersPosts.Api.Domain;
using UsersPosts.Api.Infra;

namespace UsersPosts.Api.UseCases;

public class ReadPosts
{
    private readonly PostStore _posts;
    public ReadPosts(PostStore posts) => _posts = posts;

    public Task<List<Post>> Handle() => _posts.ListLatest();
}
