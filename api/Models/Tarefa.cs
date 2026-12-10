namespace Agenda.Api.Models;

public class Tarefa
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UsuarioId { get; set; }
    public string Titulo { get; set; } = "";
    public string? Anotacao { get; set; }
    public DateOnly? Data { get; set; } // nulo = "Algum dia"
    public TimeOnly? Hora { get; set; }
    public bool Concluida { get; set; }
    public bool Importante { get; set; }
    public bool Urgente { get; set; }
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
}
