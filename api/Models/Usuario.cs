namespace Agenda.Api.Models;

public class Usuario
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Nome { get; set; } = "";
    public string Email { get; set; } = "";
    public string? SenhaHash { get; set; } // nulo para quem entra só pelo Google
    public string? GoogleId { get; set; }  // nulo para quem usa só e-mail e senha
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
}
