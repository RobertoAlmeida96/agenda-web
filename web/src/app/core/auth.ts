import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';

type Resposta = { token: string; nome: string };

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private url = `${environment.apiUrl}/auth`;

  login(email: string, senha: string) {
    return this.http.post<Resposta>(`${this.url}/login`, { email, senha })
      .pipe(tap(r => this.salvarSessao(r)));
  }

  cadastrar(nome: string, email: string, senha: string) {
    return this.http.post<Resposta>(`${this.url}/cadastro`, { nome, email, senha })
      .pipe(tap(r => this.salvarSessao(r)));
  }

  private salvarSessao(r: Resposta) {
    localStorage.setItem('token', r.token);
    localStorage.setItem('nome', r.nome);
  }

  get token() { return localStorage.getItem('token'); }
  get nome() { return localStorage.getItem('nome') ?? ''; }

  logado() { return !!this.token; }

  sair() {
    localStorage.removeItem('token');
    localStorage.removeItem('nome');
    this.router.navigate(['/login']);
  }
}
