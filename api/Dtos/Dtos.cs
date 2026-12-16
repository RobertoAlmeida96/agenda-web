using System.ComponentModel.DataAnnotations;

namespace Agenda.Api.Dtos;

public record CadastroDto(
    [property: Required, StringLength(80, MinimumLength = 2)] string Nome,
    [property: Required, EmailAddress, StringLength(160)] string Email,
    [property: Required, StringLength(100, MinimumLength = 8)] string Senha);

public record LoginDto(
    [property: Required, EmailAddress, StringLength(160)] string Email,
    [property: Required, StringLength(100)] string Senha);

public record TarefaDto(
    [property: Required, StringLength(200)] string Titulo,
    [property: StringLength(2000)] string? Anotacao,
    DateOnly? Data, TimeOnly? Hora, bool Importante, bool Urgente);

public record HabitoDto([property: Required, StringLength(120, MinimumLength = 1)] string Titulo);
public record HabitoDiaDto(DateOnly Data);
// resposta no formato que o front espera: { id, titulo, dias: string[] }
public record HabitoResposta(Guid Id, string Titulo, List<string> Dias);
