using Dapper;
using UsersPosts.Api.Domain;

namespace UsersPosts.Api.Infra;

public class PostStore
{
    private readonly Db _db;
    public PostStore(Db db) => _db = db;

    public async Task<Guid> Insert(Guid userId, string title, string body)
    {
        var id = Guid.NewGuid();
        using var cn = _db.Open();
        await cn.ExecuteAsync(
            "insert into Posts (Id, UserId, Title, Body, CreatedAt) values (@Id,@UserId,@Title,@Body,@At)",
            new
            {
                Id = id.ToString(),
                UserId = userId.ToString(),
                Title = title,
                Body = body,
                At = DateTime.UtcNow.ToString("O")
            });
        return id;
    }

    public async Task<List<Post>> ListLatest(int take = 50)
    {
        using var cn = _db.Open();
        var rows = await cn.QueryAsync<dynamic>(
            @"select p.Id, p.UserId, p.Title, p.Body, p.CreatedAt, u.Email as AuthorEmail
              from Posts p join Users u on u.Id = p.UserId
              order by p.CreatedAt desc
              limit @Take;",
            new { Take = take });

        return rows.Select(r => new Post(
            Guid.Parse((string)r.Id),
            Guid.Parse((string)r.UserId),
            (string)r.Title,
            (string)r.Body,
            DateTime.Parse((string)r.CreatedAt),
            (string)r.AuthorEmail
        )).ToList();
    }
}
