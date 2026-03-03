using UsersPosts.Api.Infra;

namespace UsersPosts.Api.UseCases;

public record RegisterCmd(string Email, string Password);

public class RegisterUser
{
    private readonly UserStore _users;
    public RegisterUser(UserStore users) => _users = users;

    public async Task Handle(RegisterCmd cmd)
    {
        var email = cmd.Email.Trim().ToLowerInvariant();
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(cmd.Password))
            throw new InvalidOperationException("Email and password are required.");

        if (await _users.FindByEmail(email) is not null)
            throw new InvalidOperationException("Email already exists.");

        var hash = PasswordHasher.Hash(cmd.Password);
        await _users.Insert(email, hash);
    }
}
