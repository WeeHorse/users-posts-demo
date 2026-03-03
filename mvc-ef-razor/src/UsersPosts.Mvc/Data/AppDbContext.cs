using Microsoft.EntityFrameworkCore;
using UsersPosts.Mvc.Entities;

namespace UsersPosts.Mvc.Data;

public class AppDbContext : DbContext
{
    public DbSet<UserEntity> Users => Set<UserEntity>();
    public DbSet<PostEntity> Posts => Set<PostEntity>();

    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<UserEntity>().HasIndex(x => x.Email).IsUnique();

        b.Entity<PostEntity>()
            .HasOne(p => p.User)
            .WithMany()
            .HasForeignKey(p => p.UserId);
    }
}
