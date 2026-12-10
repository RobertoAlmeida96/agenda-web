import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { Login } from './pages/login/login';
import { Cadastro } from './pages/cadastro/cadastro';
import { Hoje } from './pages/hoje/hoje';
import { Habitos } from './pages/habitos/habitos';
import { Calendario } from './pages/calendario/calendario';
import { Painel } from './pages/painel/painel';
import { Shell } from './layout/shell/shell';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'cadastro', component: Cadastro },
  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [
      { path: 'painel', component: Painel },
      { path: 'hoje', component: Hoje },
      { path: 'habitos', component: Habitos },
      { path: 'calendario', component: Calendario },
      { path: '', redirectTo: 'painel', pathMatch: 'full' },
    ],
  },
];
