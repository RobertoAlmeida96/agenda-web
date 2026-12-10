import { Injectable, signal } from '@angular/core';

export type Tema = 'claro' | 'escuro';

@Injectable({ providedIn: 'root' })
export class TemaService {
  readonly tema = signal<Tema>(this.inicial());

  constructor() {
    this.aplicar(this.tema());
  }

  alternar() {
    const novo: Tema = this.tema() === 'escuro' ? 'claro' : 'escuro';
    this.tema.set(novo);
    localStorage.setItem('tema', novo);
    this.aplicar(novo);
  }

  private inicial(): Tema {
    const salvo = localStorage.getItem('tema') as Tema | null;
    if (salvo === 'claro' || salvo === 'escuro') return salvo;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';
  }

  private aplicar(tema: Tema) {
    document.documentElement.classList.toggle('dark', tema === 'escuro');
  }
}
