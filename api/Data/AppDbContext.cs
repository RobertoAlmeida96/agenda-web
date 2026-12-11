using Agenda.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace Agenda.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Usuario> Usuarios => Set<Usuario>();
    public DbSet<Tarefa> Tarefas => Set<Tarefa>();
    public DbSet<Habito> Habitos => Set<Habito>();
    public DbSet<HabitoDia> HabitoDias => Set<HabitoDia>();

    protected override void OnModelCreating(ModelBuilder mb)
    {
        mb.Entity<Usuario>().HasIndex(u => u.Email).IsUnique();

        mb.Entity<Tarefa>()
            .HasOne<Usuario>().WithMany()
            .HasForeignKey(t => t.UsuarioId);

        mb.Entity<Tarefa>().HasIndex(t => new { t.UsuarioId, t.Data });

        mb.Entity<Habito>()
            .HasOne<Usuario>().WithMany()
            .HasForeignKey(h => h.UsuarioId);

        mb.Entity<Habito>()
            .HasMany(h => h.Dias).WithOne()
            .HasForeignKey(d => d.HabitoId)
            .OnDelete(DeleteBehavior.Cascade);

        mb.Entity<HabitoDia>().HasIndex(d => new { d.HabitoId, d.Data }).IsUnique();
    }
}
