namespace Agenda.Api.Dtos;

public record CadastroDto(string Nome, string Email, string Senha);
public record LoginDto(string Email, string Senha);
public record TarefaDto(string Titulo, string? Anotacao, DateOnly? Data,
    TimeOnly? Hora, bool Importante, bool Urgente);

public record HabitoDto(string Titulo);
public record HabitoDiaDto(DateOnly Data);
// resposta no formato que o front espera: { id, titulo, dias: string[] }
public record HabitoResposta(Guid Id, string Titulo, List<string> Dias);
