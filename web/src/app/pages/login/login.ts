import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth';
import { dataDeHoje } from '../../core/datas';
import { AgendaPreview } from '../../shared/agenda-preview/agenda-preview';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink, AgendaPreview],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);

  email = '';
  senha = '';
  erro = signal('');

  hoje = dataDeHoje();

  entrar() {
    this.auth.login(this.email, this.senha).subscribe({
      next: () => this.router.navigate(['/hoje']),
      error: () => this.erro.set('E-mail ou senha inválidos'),
    });
  }
}
