using Microsoft.EntityFrameworkCore;
using UsersPosts.Mvc.Data;
using UsersPosts.Mvc.Entities;

namespace UsersPosts.Mvc.Repositories;

public class UserRepository
{
    private readonly AppDbContext _db;
    public UserRepository(AppDbContext db) => _db = db;

    public Task<UserEntity?> FindByEmail(string email) =>
        _db.Users.FirstOrDefaultAsync(u => u.Email == email);

    public async Task Add(UserEntity user)
    {
        _db.Users.Add(user);
        await _db.SaveChangesAsync();
    }
}
