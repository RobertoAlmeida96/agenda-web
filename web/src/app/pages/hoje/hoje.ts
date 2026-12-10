import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TarefaService } from '../../core/tarefa';
import { Tarefa } from '../../core/tarefa.model';

@Component({
  selector: 'app-hoje',
  imports: [FormsModule],
  templateUrl: './hoje.html',
  styleUrl: './hoje.scss',
})
export class Hoje implements OnInit {
  private service = inject(TarefaService);

  hoje = new Date().toLocaleDateString('en-CA'); // formato "2026-11-24"
  dataLonga = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  tarefas = signal<Tarefa[]>([]);
  concluidas = computed(() => this.tarefas().filter(t => t.concluida).length);
  progresso = computed(() => {
    const total = this.tarefas().length;
    return total ? Math.round((this.concluidas() / total) * 100) : 0;
  });
  novoTitulo = '';

  ngOnInit() {
    this.carregar();
  }

  carregar() {
    this.service.listar({ inicio: this.hoje, fim: this.hoje })
      .subscribe(lista => this.tarefas.set(lista));
  }

  adicionar() {
    if (!this.novoTitulo.trim()) return;
    this.service.criar({ titulo: this.novoTitulo, data: this.hoje, importante: false, urgente: false })
      .subscribe(() => {
        this.novoTitulo = '';
        this.carregar();
      });
  }

  concluir(t: Tarefa) {
    this.service.concluir(t.id).subscribe(() => this.carregar());
  }

  excluir(t: Tarefa) {
    this.service.excluir(t.id).subscribe(() => this.carregar());
  }
}
