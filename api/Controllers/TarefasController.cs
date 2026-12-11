using System.Security.Claims;
using Agenda.Api.Data;
using Agenda.Api.Dtos;
using Agenda.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Agenda.Api.Controllers;

[ApiController]
[Route("api/tarefas")]
[Authorize]
public class TarefasController(AppDbContext db) : ControllerBase
{
    Guid UsuarioId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    // GET /tarefas?inicio=2026-11-01&fim=2026-11-30&busca=reunião&concluida=false&semData=true
    [HttpGet]
    public async Task<IActionResult> Listar(DateOnly? inicio, DateOnly? fim, string? busca,
        bool? concluida, bool? semData)
    {
        var usuarioId = UsuarioId;
        var query = db.Tarefas.Where(t => t.UsuarioId == usuarioId);

        if (semData == true) query = query.Where(t => t.Data == null);
        if (inicio is not null) query = query.Where(t => t.Data >= inicio);
        if (fim is not null) query = query.Where(t => t.Data <= fim);
        if (concluida is not null) query = query.Where(t => t.Concluida == concluida);

        if (!string.IsNullOrWhiteSpace(busca))
            query = query.Where(t =>
                EF.Functions.ILike(t.Titulo, $"%{busca}%") ||
                (t.Anotacao != null && EF.Functions.ILike(t.Anotacao, $"%{busca}%")));

        var lista = await query.OrderBy(t => t.Data).ThenBy(t => t.Hora).ToListAsync();
        return Ok(lista);
    }

    [HttpPost]
    public async Task<IActionResult> Criar(TarefaDto dto)
    {
        var tarefa = new Tarefa { UsuarioId = UsuarioId };
        Preencher(tarefa, dto);
        db.Tarefas.Add(tarefa);
        await db.SaveChangesAsync();
        return Ok(tarefa);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Editar(Guid id, TarefaDto dto)
    {
        var tarefa = await Buscar(id);
        if (tarefa is null) return NotFound();
        Preencher(tarefa, dto);
        await db.SaveChangesAsync();
        return Ok(tarefa);
    }

    // marca e desmarca (alterna)
    [HttpPatch("{id}/concluir")]
    public async Task<IActionResult> Concluir(Guid id)
    {
        var tarefa = await Buscar(id);
        if (tarefa is null) return NotFound();
        tarefa.Concluida = !tarefa.Concluida;
        await db.SaveChangesAsync();
        return Ok(tarefa);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Excluir(Guid id)
    {
        var tarefa = await Buscar(id);
        if (tarefa is null) return NotFound();
        db.Tarefas.Remove(tarefa);
        await db.SaveChangesAsync();
        return NoContent();
    }

    Task<Tarefa?> Buscar(Guid id)
    {
        var usuarioId = UsuarioId;
        return db.Tarefas.FirstOrDefaultAsync(t => t.Id == id && t.UsuarioId == usuarioId);
    }

    static void Preencher(Tarefa t, TarefaDto dto)
    {
        t.Titulo = dto.Titulo;
        t.Anotacao = dto.Anotacao;
        t.Data = dto.Data;
        t.Hora = dto.Hora;
        t.Importante = dto.Importante;
        t.Urgente = dto.Urgente;
    }
}
