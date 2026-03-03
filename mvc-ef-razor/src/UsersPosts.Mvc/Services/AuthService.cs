using UsersPosts.Mvc.Entities;
using UsersPosts.Mvc.Repositories;

namespace UsersPosts.Mvc.Services;

public class AuthService
{
    private readonly UserRepository _users;
    public AuthService(UserRepository users) => _users = users;

    public async Task Register(string email, string password)
    {
        var normalized = email.Trim().ToLowerInvariant();
        if (await _users.FindByEmail(normalized) is not null)
            throw new InvalidOperationException("Email already exists.");

        var user = new UserEntity
        {
            Email = normalized,
            PasswordHash = PasswordHasher.Hash(password)
        };

        await _users.Add(user);
    }

    public async Task<UserEntity> Authenticate(string email, string password)
    {
        var normalized = email.Trim().ToLowerInvariant();
        var user = await _users.FindByEmail(normalized)
                   ?? throw new InvalidOperationException("Invalid credentials.");

        if (!PasswordHasher.Verify(password, user.PasswordHash))
            throw new InvalidOperationException("Invalid credentials.");

        return user;
    }
}
