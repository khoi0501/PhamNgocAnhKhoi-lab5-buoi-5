using System.Security.Cryptography;
using System.Text;

namespace lab5.Services;

public static class PasswordHasher
{
    public static string Hash(string password)
    {
        using var sha = SHA256.Create();
        var bytes = Encoding.UTF8.GetBytes(password);
        var hashBytes = sha.ComputeHash(bytes);
        return Convert.ToBase64String(hashBytes);
    }

    public static bool Verify(string rawPassword, string hashedPassword)
    {
        var computedHash = Hash(rawPassword);
        return CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(computedHash),
            Encoding.UTF8.GetBytes(hashedPassword));
    }
}

