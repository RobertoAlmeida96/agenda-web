import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Tarefa } from './tarefa.model';

@Injectable({ providedIn: 'root' })
export class TarefaService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/tarefas`;

  listar(filtros: { inicio?: string; fim?: string; busca?: string }) {
    let params = new HttpParams();
    Object.entries(filtros).forEach(([k, v]) => { if (v) params = params.set(k, v); });
    return this.http.get<Tarefa[]>(this.url, { params });
  }

  criar(tarefa: Partial<Tarefa>) {
    return this.http.post<Tarefa>(this.url, tarefa);
  }

  editar(id: string, tarefa: Partial<Tarefa>) {
    return this.http.put<Tarefa>(`${this.url}/${id}`, tarefa);
  }

  concluir(id: string) {
    return this.http.patch<Tarefa>(`${this.url}/${id}/concluir`, {});
  }

  excluir(id: string) {
    return this.http.delete(`${this.url}/${id}`);
  }
}
