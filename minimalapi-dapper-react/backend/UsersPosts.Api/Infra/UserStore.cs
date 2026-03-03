using Dapper;

namespace UsersPosts.Api.Infra;

public class UserStore
{
    private readonly Db _db;
    public UserStore(Db db) => _db = db;

    public async Task<(Guid Id, string Email, string PasswordHash)?> FindByEmail(string email)
    {
        using var cn = _db.Open();
        var row = await cn.QuerySingleOrDefaultAsync<dynamic>(
            "select Id, Email, PasswordHash from Users where Email=@Email",
            new { Email = email });

        if (row is null) return null;
        return (Guid.Parse((string)row.Id), (string)row.Email, (string)row.PasswordHash);
    }

    public async Task<Guid> Insert(string email, string passwordHash)
    {
        var id = Guid.NewGuid();
        using var cn = _db.Open();
        await cn.ExecuteAsync(
            "insert into Users (Id, Email, PasswordHash, CreatedAt) values (@Id, @Email, @Hash, @At)",
            new { Id = id.ToString(), Email = email, Hash = passwordHash, At = DateTime.UtcNow.ToString("O") });
        return id;
    }
}
