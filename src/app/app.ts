import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common'; 
import { UsuarioLogado } from './models/usuario.model'; 

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class AppComponent {
  // Simulando um usuário logado usando o molde da sua interface
  usuarioAtual: UsuarioLogado = {
    id: 1,
    nome: 'Alex Napoleão',
    usuario: 'alex.gerente',
    cargo: 'GERENTE',
    token: 'token-ficticio-12345'
  };
}