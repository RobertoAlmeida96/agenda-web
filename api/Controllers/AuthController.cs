using Agenda.Api.Data;
using Agenda.Api.Dtos;
using Agenda.Api.Models;
using Agenda.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;

namespace Agenda.Api.Controllers;

[ApiController]
[Route("api/auth")]
[EnableRateLimiting("auth")]
public class AuthController(AppDbContext db, TokenService tokens) : ControllerBase
{
    [HttpPost("cadastro")]
    public async Task<IActionResult> Cadastro(CadastroDto dto)
    {
        var email = dto.Email.Trim().ToLower();
        if (await db.Usuarios.AnyAsync(u => u.Email == email))
            return Conflict("E-mail já cadastrado.");

        var usuario = new Usuario
        {
            Nome = dto.Nome,
            Email = email,
            SenhaHash = BCrypt.Net.BCrypt.HashPassword(dto.Senha)
        };
        db.Usuarios.Add(usuario);
        await db.SaveChangesAsync();

        return Ok(new { token = tokens.Gerar(usuario), nome = usuario.Nome });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        var email = dto.Email.Trim().ToLower();
        var usuario = await db.Usuarios.FirstOrDefaultAsync(u => u.Email == email);

        if (usuario?.SenhaHash is null || !BCrypt.Net.BCrypt.Verify(dto.Senha, usuario.SenhaHash))
            return Unauthorized("E-mail ou senha inválidos.");

        return Ok(new { token = tokens.Gerar(usuario), nome = usuario.Nome });
    }
}
