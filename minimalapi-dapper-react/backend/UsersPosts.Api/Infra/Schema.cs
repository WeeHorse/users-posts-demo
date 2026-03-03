using Dapper;

namespace UsersPosts.Api.Infra;

public static class Schema
{
    public static async Task EnsureCreated(Db db)
    {
        using var cn = db.Open();

        await cn.ExecuteAsync(@"
create table if not exists Users (
    Id text primary key,
    Email text not null unique,
    PasswordHash text not null,
    CreatedAt text not null
);
");

        await cn.ExecuteAsync(@"
create table if not exists Posts (
    Id text primary key,
    UserId text not null,
    Title text not null,
    Body text not null,
    CreatedAt text not null,
    foreign key(UserId) references Users(Id)
);
");

        await cn.ExecuteAsync("create index if not exists IX_Posts_CreatedAt on Posts(CreatedAt desc);");
    }
}
