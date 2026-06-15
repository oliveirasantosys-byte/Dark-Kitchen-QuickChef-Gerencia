import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class Login {
  usuario = '';
  senha = '';
  senhaVisivel = false;
  carregando = false;
  erroMensagem = '';

  constructor(private router: Router) {}

  alternarVisibilidadeSenha(): void {
    this.senhaVisivel = !this.senhaVisivel;
  }

  fazerLogin(): void {
    if (!this.usuario || !this.senha) {
      this.erroMensagem = 'Preencha todos os campos obrigatórios.';
      return;
    }

    this.carregando = true;
    this.erroMensagem = '';

    setTimeout(() => {
      const userLower = this.usuario.toLowerCase();

      if (userLower === 'chef' && this.senha === '123') {
        this.router.navigate(['/cozinha']);
      } else if (userLower === 'moto' && this.senha === '123') {
        this.router.navigate(['/motoboy']);
      } else if (userLower === 'admin' && this.senha === '123') {
        this.router.navigate(['/gerente']);
      } else {
        this.erroMensagem = 'Usuário ou senha incorretos.';
        this.carregando = false;
      }
    }, 1500);
  }
}