namespace Agenda.Api.Models;

// Um dia em que o hábito foi concluído.
public class HabitoDia
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid HabitoId { get; set; }
    public DateOnly Data { get; set; }
}
