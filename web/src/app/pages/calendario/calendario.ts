import { AfterViewInit, Component, ViewChild, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FullCalendarModule, FullCalendarComponent } from '@fullcalendar/angular';
import { CalendarOptions, DatesSetArg, EventClickArg } from '@fullcalendar/core';
import ptBrLocale from '@fullcalendar/core/locales/pt-br';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin, { DateClickArg } from '@fullcalendar/interaction';
import { TarefaService } from '../../core/tarefa';
import { Tarefa } from '../../core/tarefa.model';

@Component({
  selector: 'app-calendario',
  imports: [FullCalendarModule, FormsModule],
  templateUrl: './calendario.html',
  styleUrl: './calendario.scss',
})
export class Calendario implements AfterViewInit {
  @ViewChild(FullCalendarComponent) private calendarEl?: FullCalendarComponent;

  private service = inject(TarefaService);

  // intervalo visível atual (para recarregar depois de salvar)
  private inicio = '';
  private fim = '';

  // estado do modal
  modalAberto = signal(false);
  editandoId = signal<string | null>(null);
  form = { titulo: '', anotacao: '', data: '', hora: '', importante: false, urgente: false };

  calendarOptions: CalendarOptions = {
    plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
    initialView: 'dayGridMonth',
    locale: ptBrLocale,
    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: 'dayGridMonth,timeGridWeek,timeGridDay',
    },
    height: 'auto',
    datesSet: (arg: DatesSetArg) => this.aoMudarPeriodo(arg),
    dateClick: (arg: DateClickArg) => this.aoClicarDia(arg),
    eventClick: (arg: EventClickArg) => this.aoClicarEvento(arg),
  };

  ngAfterViewInit() {
    // se o datesSet rodou antes da view estar pronta, carrega agora
    if (this.inicio) this.carregar();
  }

  private aoMudarPeriodo(arg: DatesSetArg) {
    this.inicio = this.fmt(arg.start);
    // arg.end é exclusivo (dia seguinte ao último visível)
    const fimDate = new Date(arg.end);
    fimDate.setDate(fimDate.getDate() - 1);
    this.fim = this.fmt(fimDate);
    this.carregar();
  }

  private carregar() {
    const api = this.calendarEl?.getApi();
    if (!api || !this.inicio) return;
    this.service.listar({ inicio: this.inicio, fim: this.fim }).subscribe(tarefas => {
      api.removeAllEvents();
      for (const t of tarefas) {
        api.addEvent({
          id: t.id,
          title: t.titulo,
          start: t.hora ? `${t.data}T${t.hora}` : (t.data ?? undefined),
          allDay: !t.hora,
          backgroundColor: this.cor(t),
          borderColor: this.cor(t),
          extendedProps: { tarefa: t },
        });
      }
    });
  }

  private cor(t: Tarefa): string {
    if (t.concluida) return '#9ca3af';                // cinza
    if (t.importante && t.urgente) return '#dc2626';  // vermelho
    if (t.urgente) return '#ea580c';                  // laranja
    if (t.importante) return '#b45309';               // âmbar (importante)
    return '#16a34a';                                 // verde
  }

  // clicar num dia vazio -> nova tarefa naquele dia
  private aoClicarDia(arg: DateClickArg) {
    this.editandoId.set(null);
    this.form = { titulo: '', anotacao: '', data: arg.dateStr.slice(0, 10), hora: '', importante: false, urgente: false };
    this.modalAberto.set(true);
  }

  // clicar num evento -> editar a tarefa
  private aoClicarEvento(arg: EventClickArg) {
    const t = arg.event.extendedProps['tarefa'] as Tarefa;
    this.editandoId.set(t.id);
    this.form = {
      titulo: t.titulo,
      anotacao: t.anotacao ?? '',
      data: t.data ?? '',
      hora: t.hora ? t.hora.slice(0, 5) : '',
      importante: t.importante,
      urgente: t.urgente,
    };
    this.modalAberto.set(true);
  }

  salvar() {
    if (!this.form.titulo.trim()) return;
    const dto: Partial<Tarefa> = {
      titulo: this.form.titulo,
      anotacao: this.form.anotacao || null,
      data: this.form.data || null,
      hora: this.form.hora ? `${this.form.hora}:00` : null,
      importante: this.form.importante,
      urgente: this.form.urgente,
    };
    const id = this.editandoId();
    const req = id ? this.service.editar(id, dto) : this.service.criar(dto);
    req.subscribe(() => { this.fechar(); this.carregar(); });
  }

  concluir() {
    const id = this.editandoId();
    if (!id) return;
    this.service.concluir(id).subscribe(() => { this.fechar(); this.carregar(); });
  }

  excluir() {
    const id = this.editandoId();
    if (!id) return;
    this.service.excluir(id).subscribe(() => { this.fechar(); this.carregar(); });
  }

  fechar() {
    this.modalAberto.set(false);
    this.editandoId.set(null);
  }

  private fmt(d: Date): string {
    return d.toLocaleDateString('en-CA'); // "2026-11-24" no fuso local
  }
}
