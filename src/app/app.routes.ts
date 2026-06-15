import { Routes } from '@angular/router';
import { Gerente } from './pages/gerente/gerente';
import { Cozinha } from './pages/cozinha/cozinha';
import { Motoboy } from './pages/motoboy/motoboy';
import { Login } from './pages/login/login';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' }, // Entra direto na página de login
  { path: 'login', component: Login },
  { path: 'gerente', component: Gerente },
  { path: 'cozinha', component: Cozinha },
  { path: 'motoboy', component: Motoboy },
  { path: '**', redirectTo: 'login' } // Se digitar errado, volta pro início
];