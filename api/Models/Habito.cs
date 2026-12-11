namespace Agenda.Api.Models;

public class Habito
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UsuarioId { get; set; }
    public string Titulo { get; set; } = "";
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
    public List<HabitoDia> Dias { get; set; } = [];
}
