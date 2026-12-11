import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Habito } from './habito.model';
import { hojeISO } from './datas';

/**
 * Armazenamento de hábitos (API .NET).
 * Mantém a fachada de signal: o componente lê `habitos()` e as mutações
 * disparam HTTP e atualizam o signal na resposta.
 */
@Injectable({ providedIn: 'root' })
export class HabitoService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/habitos`;
  readonly habitos = signal<Habito[]>([]);

  constructor() {
    this.carregar();
  }

  private carregar() {
    this.http.get<Habito[]>(this.url).subscribe(lista => this.habitos.set(lista));
  }

  criar(titulo: string) {
    const t = titulo.trim();
    if (!t) return;
    this.http.post<Habito>(this.url, { titulo: t })
      .subscribe(novo => this.habitos.update(lista => [...lista, novo]));
  }

  excluir(id: string) {
    this.http.delete(`${this.url}/${id}`)
      .subscribe(() => this.habitos.update(lista => lista.filter(h => h.id !== id)));
  }

  /** Marca/desmarca o hábito num dia (ISO). Sem data = hoje. */
  alternarDia(id: string, iso: string = hojeISO()) {
    this.http.post<Habito>(`${this.url}/${id}/dias`, { data: iso })
      .subscribe(atualizado =>
        this.habitos.update(lista => lista.map(h => (h.id === id ? atualizado : h))));
  }
}
