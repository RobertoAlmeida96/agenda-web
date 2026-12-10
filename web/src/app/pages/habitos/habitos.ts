import { Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HabitoService } from '../../core/habito';
import { hojeISO, semanaISO } from '../../core/datas';

@Component({
  selector: 'app-habitos',
  imports: [FormsModule],
  templateUrl: './habitos.html',
  styleUrl: './habitos.scss',
})
export class Habitos {
  private service = inject(HabitoService);

  habitos = this.service.habitos;
  semana = semanaISO();
  hoje = hojeISO();
  novoTitulo = '';

  concluidosHoje = computed(() => this.habitos().filter(h => h.dias.includes(this.hoje)).length);

  adicionar() {
    if (!this.novoTitulo.trim()) return;
    this.service.criar(this.novoTitulo);
    this.novoTitulo = '';
  }

  alternar(id: string, iso: string) {
    this.service.alternarDia(id, iso);
  }

  excluir(id: string) {
    this.service.excluir(id);
  }

  feito(dias: string[], iso: string): boolean {
    return dias.includes(iso);
  }
}
