using UsersPosts.Api.Infra;

namespace UsersPosts.Api.UseCases;

public record CreatePostCmd(string Title, string Body);

public class CreatePost
{
    private readonly PostStore _posts;
    public CreatePost(PostStore posts) => _posts = posts;

    public async Task Handle(Guid userId, CreatePostCmd cmd)
    {
        if (string.IsNullOrWhiteSpace(cmd.Title))
            throw new InvalidOperationException("Title is required.");

        await _posts.Insert(userId, cmd.Title.Trim(), cmd.Body ?? "");
    }
}
