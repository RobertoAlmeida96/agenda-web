import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth';
import { dataDeHoje } from '../../core/datas';

@Component({
  selector: 'app-cadastro',
  imports: [FormsModule, RouterLink],
  templateUrl: './cadastro.html',
  styleUrl: './cadastro.scss',
})
export class Cadastro {
  private auth = inject(AuthService);
  private router = inject(Router);

  nome = '';
  email = '';
  senha = '';
  erro = signal('');

  hoje = dataDeHoje();

  criar() {
    this.auth.cadastrar(this.nome, this.email, this.senha).subscribe({
      next: () => this.router.navigate(['/hoje']),
      error: () => this.erro.set('Não foi possível criar a conta. Verifique os dados.'),
    });
  }
}
