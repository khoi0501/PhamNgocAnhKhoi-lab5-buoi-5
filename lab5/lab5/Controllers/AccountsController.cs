using lab5.Dtos;
using lab5.Models;
using lab5.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace lab5.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AccountsController : ControllerBase
{
    private readonly Lab5Context _context;

    public AccountsController(Lab5Context context)
    {
        _context = context;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request)
    {
        if (!ModelState.IsValid)
        {
            return ValidationProblem(ModelState);
        }

        if (!string.Equals(request.Password, request.ConfirmPassword, StringComparison.Ordinal))
        {
            return BadRequest(new { message = "Mật khẩu xác nhận không khớp." });
        }

        var normalizedEmail = NormalizeEmail(request.Email);
        var exists = await _context.TaiKhoans.AnyAsync(x => x.Email == normalizedEmail);
        if (exists)
        {
            return Conflict(new { message = "Email đã tồn tại." });
        }

        var account = new TaiKhoan
        {
            Email = normalizedEmail,
            MatKhau = PasswordHasher.Hash(request.Password)
        };

        _context.TaiKhoans.Add(account);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetAccountById), new { id = account.Id }, AccountResponse.FromEntity(account));
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        if (!ModelState.IsValid)
        {
            return ValidationProblem(ModelState);
        }

        var normalizedEmail = NormalizeEmail(request.Email);
        var account = await _context.TaiKhoans.SingleOrDefaultAsync(x => x.Email == normalizedEmail);

        if (account == null || !PasswordHasher.Verify(request.Password, account.MatKhau))
        {
            return Unauthorized(new { message = "Email hoặc mật khẩu không hợp lệ." });
        }

        return Ok(AccountResponse.FromEntity(account));
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetAccountById(long id)
    {
        var account = await _context.TaiKhoans.FindAsync(id);
        if (account == null)
        {
            return NotFound();
        }

        return Ok(AccountResponse.FromEntity(account));
    }

    private static string NormalizeEmail(string email) => email.Trim().ToLowerInvariant();
}

