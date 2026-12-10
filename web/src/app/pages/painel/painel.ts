import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TarefaService } from '../../core/tarefa';
import { Tarefa } from '../../core/tarefa.model';

type DiaBarra = { label: string; data: string; total: number; feitas: number };

@Component({
  selector: 'app-painel',
  imports: [RouterLink],
  templateUrl: './painel.html',
  styleUrl: './painel.scss',
})
export class Painel implements OnInit {
  private service = inject(TarefaService);

  private hojeStr = new Date().toLocaleDateString('en-CA');
  tarefasSemana = signal<Tarefa[]>([]);
  dias = signal<DiaBarra[]>([]);

  // KPIs de hoje
  private hoje = computed(() => this.tarefasSemana().filter(t => t.data === this.hojeStr));
  totalHoje = computed(() => this.hoje().length);
  concluidasHoje = computed(() => this.hoje().filter(t => t.concluida).length);
  pendentesHoje = computed(() => this.hoje().filter(t => !t.concluida).length);
  importantesHoje = computed(() => this.hoje().filter(t => t.importante).length);
  percentConcluido = computed(() => {
    const t = this.totalHoje();
    return t === 0 ? 0 : Math.round((this.concluidasHoje() / t) * 100);
  });

  // lista de pendentes da semana
  pendentes = computed(() => this.tarefasSemana().filter(t => !t.concluida).slice(0, 5));

  // maior barra (para escalar o gráfico)
  maxBarra = computed(() => Math.max(1, ...this.dias().map(d => d.total)));

  ngOnInit() {
    const { inicio, fim, dias } = this.montarSemana();
    this.service.listar({ inicio, fim }).subscribe(tarefas => {
      this.tarefasSemana.set(tarefas);
      const mapa = new Map<string, { total: number; feitas: number }>();
      for (const d of dias) mapa.set(d.data, { total: 0, feitas: 0 });
      for (const t of tarefas) {
        if (t.data && mapa.has(t.data)) {
          const m = mapa.get(t.data)!;
          m.total++;
          if (t.concluida) m.feitas++;
        }
      }
      this.dias.set(dias.map(d => ({ ...d, ...mapa.get(d.data)! })));
    });
  }

  corPrioridade(t: Tarefa): string {
    if (t.importante && t.urgente) return 'bg-red-500';
    if (t.urgente) return 'bg-orange-500';
    if (t.importante) return 'bg-[var(--acc)]';
    return 'bg-[var(--muted)]';
  }

  private montarSemana() {
    const hoje = new Date();
    const diaSemana = (hoje.getDay() + 6) % 7; // 0 = segunda-feira
    const inicioDate = new Date(hoje);
    inicioDate.setDate(hoje.getDate() - diaSemana);

    const nomes = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
    const dias: DiaBarra[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(inicioDate);
      d.setDate(inicioDate.getDate() + i);
      dias.push({ label: nomes[i], data: d.toLocaleDateString('en-CA'), total: 0, feitas: 0 });
    }
    const fimDate = new Date(inicioDate);
    fimDate.setDate(inicioDate.getDate() + 6);

    return {
      inicio: inicioDate.toLocaleDateString('en-CA'),
      fim: fimDate.toLocaleDateString('en-CA'),
      dias,
    };
  }
}
