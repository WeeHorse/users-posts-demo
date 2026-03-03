using Microsoft.Data.Sqlite;
using System.Data;

namespace UsersPosts.Api.Infra;

public class Db
{
    private readonly string _cs;
    public Db(IConfiguration cfg) => _cs = cfg.GetConnectionString("db")!;
    public IDbConnection Open() => new SqliteConnection(_cs);
}
