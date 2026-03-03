namespace UsersPosts.Api.Domain;

public record User(Guid Id, string Email);
public record Post(Guid Id, Guid UserId, string Title, string Body, DateTime CreatedAt, string AuthorEmail);
