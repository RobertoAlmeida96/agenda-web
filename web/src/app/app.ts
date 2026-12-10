import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TemaService } from './core/tema';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('agenda-web');
  // Aplica o tema (claro/escuro) já no boot, antes de qualquer tela.
  private tema = inject(TemaService);
}
