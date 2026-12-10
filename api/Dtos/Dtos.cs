namespace Agenda.Api.Dtos;

public record CadastroDto(string Nome, string Email, string Senha);
public record LoginDto(string Email, string Senha);
public record TarefaDto(string Titulo, string? Anotacao, DateOnly? Data,
    TimeOnly? Hora, bool Importante, bool Urgente);
