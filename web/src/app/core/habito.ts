import { Injectable, signal } from '@angular/core';
import { Habito } from './habito.model';
import { hojeISO } from './datas';

/**
 * Armazenamento de hábitos.
 * TEMPORÁRIO: usa localStorage para o front funcionar sem backend.
 * Trocar por chamadas HTTP (ver tarefa.ts) quando a API de hábitos existir.
 */
@Injectable({ providedIn: 'root' })
export class HabitoService {
  private readonly chave = 'habitos';
  readonly habitos = signal<Habito[]>(this.carregar());

  criar(titulo: string) {
    const novo: Habito = { id: crypto.randomUUID(), titulo: titulo.trim(), dias: [] };
    this.habitos.update(lista => [...lista, novo]);
    this.salvar();
  }

  excluir(id: string) {
    this.habitos.update(lista => lista.filter(h => h.id !== id));
    this.salvar();
  }

  /** Marca/desmarca o hábito num dia (ISO). Sem data = hoje. */
  alternarDia(id: string, iso: string = hojeISO()) {
    this.habitos.update(lista =>
      lista.map(h => {
        if (h.id !== id) return h;
        const dias = h.dias.includes(iso)
          ? h.dias.filter(d => d !== iso)
          : [...h.dias, iso];
        return { ...h, dias };
      }),
    );
    this.salvar();
  }

  private carregar(): Habito[] {
    try {
      const bruto = localStorage.getItem(this.chave);
      return bruto ? (JSON.parse(bruto) as Habito[]) : [];
    } catch {
      return [];
    }
  }

  private salvar() {
    localStorage.setItem(this.chave, JSON.stringify(this.habitos()));
  }
}
