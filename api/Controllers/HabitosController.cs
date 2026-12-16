using System.Security.Claims;
using Agenda.Api.Data;
using Agenda.Api.Dtos;
using Agenda.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Agenda.Api.Controllers;

[ApiController]
[Route("api/habitos")]
[Authorize]
public class HabitosController(AppDbContext db) : ControllerBase
{
    Guid UsuarioId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<IActionResult> Listar()
    {
        var usuarioId = UsuarioId;
        var lista = await db.Habitos
            .Where(h => h.UsuarioId == usuarioId)
            .OrderBy(h => h.CriadoEm)
            .Select(h => new HabitoResposta(
                h.Id, h.Titulo,
                h.Dias.OrderBy(d => d.Data)
                    .Select(d => d.Data.ToString("yyyy-MM-dd")).ToList()))
            .ToListAsync();
        return Ok(lista);
    }

    [HttpPost]
    public async Task<IActionResult> Criar(HabitoDto dto)
    {
        var habito = new Habito { UsuarioId = UsuarioId, Titulo = dto.Titulo.Trim() };
        db.Habitos.Add(habito);
        await db.SaveChangesAsync();
        return Ok(new HabitoResposta(habito.Id, habito.Titulo, []));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Excluir(Guid id)
    {
        var habito = await Buscar(id);
        if (habito is null) return NotFound();
        db.Habitos.Remove(habito);
        await db.SaveChangesAsync();
        return NoContent();
    }

    // marca/desmarca o hábito num dia (alterna)
    [HttpPost("{id}/dias")]
    public async Task<IActionResult> AlternarDia(Guid id, HabitoDiaDto dto)
    {
        var habito = await Buscar(id);
        if (habito is null) return NotFound();

        var dia = habito.Dias.FirstOrDefault(d => d.Data == dto.Data);
        if (dia is null)
        {
            // Add explícito no DbSet força o estado Added. Pela navegação, o EF veria o
            // Id já preenchido (Guid.NewGuid no model) e tentaria UPDATE em vez de INSERT.
            // O fixup do EF já insere o novo dia em habito.Dias (não adicionar de novo).
            db.HabitoDias.Add(new HabitoDia { HabitoId = habito.Id, Data = dto.Data });
        }
        else
            habito.Dias.Remove(dia);

        await db.SaveChangesAsync();

        var dias = habito.Dias.OrderBy(d => d.Data)
            .Select(d => d.Data.ToString("yyyy-MM-dd")).ToList();
        return Ok(new HabitoResposta(habito.Id, habito.Titulo, dias));
    }

    Task<Habito?> Buscar(Guid id)
    {
        var usuarioId = UsuarioId;
        return db.Habitos.Include(h => h.Dias)
            .FirstOrDefaultAsync(h => h.Id == id && h.UsuarioId == usuarioId);
    }
}
