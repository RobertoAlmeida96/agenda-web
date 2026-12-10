using Agenda.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace Agenda.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Usuario> Usuarios => Set<Usuario>();
    public DbSet<Tarefa> Tarefas => Set<Tarefa>();

    protected override void OnModelCreating(ModelBuilder mb)
    {
        mb.Entity<Usuario>().HasIndex(u => u.Email).IsUnique();

        mb.Entity<Tarefa>()
            .HasOne<Usuario>().WithMany()
            .HasForeignKey(t => t.UsuarioId);

        mb.Entity<Tarefa>().HasIndex(t => new { t.UsuarioId, t.Data });
    }
}
