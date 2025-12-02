using lab5.Models;

namespace lab5.Dtos;

public class AccountResponse
{
    public long Id { get; init; }
    public string Email { get; init; } = string.Empty;

    public static AccountResponse FromEntity(TaiKhoan account) => new()
    {
        Id = account.Id,
        Email = account.Email
    };
}

