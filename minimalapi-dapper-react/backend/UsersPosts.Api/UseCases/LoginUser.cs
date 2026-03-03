using UsersPosts.Api.Domain;
using UsersPosts.Api.Infra;

namespace UsersPosts.Api.UseCases;

public record LoginCmd(string Email, string Password);

public class LoginUser
{
    private readonly UserStore _users;
    public LoginUser(UserStore users) => _users = users;

    public async Task<User> Handle(LoginCmd cmd)
    {
        var email = cmd.Email.Trim().ToLowerInvariant();
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(cmd.Password))
            throw new InvalidOperationException("Email and password are required.");

        var row = await _users.FindByEmail(email)
                  ?? throw new InvalidOperationException("Invalid credentials.");

        if (!PasswordHasher.Verify(cmd.Password, row.PasswordHash))
            throw new InvalidOperationException("Invalid credentials.");

        return new User(row.Id, row.Email);
    }
}
