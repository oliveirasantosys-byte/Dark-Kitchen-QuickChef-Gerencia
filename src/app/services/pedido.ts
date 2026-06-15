import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

// Modelo de como é um pedido no seu sistema
export interface Pedido {
  id: number;
  cliente: string;
  itens: string;
  status: 'Pendente' | 'Preparando' | 'Pronto' | 'Em Entrega' | 'Entregue';
  canal: 'iFood' | 'WhatsApp' | 'Balcão';
  valor: number;
}

@Injectable({
  providedIn: 'root'
})
export class PedidoService {
  // Lista inicial de pedidos simulados
  private listaPedidos: Pedido[] = [
    { id: 101, cliente: 'Carlos Silva', itens: '1x Pizza Calabresa, 1x Coca', status: 'Pendente', canal: 'iFood', valor: 45.00 },
    { id: 102, cliente: 'Ana Souza', itens: '2x X-Burguer, 1x Batata', status: 'Preparando', canal: 'WhatsApp', valor: 62.50 },
    { id: 103, cliente: 'Marcos Lima', itens: '1x Combo Sushis 20 pçs', status: 'Pronto', canal: 'Balcão', valor: 89.90 }
  ];

  // O BehaviorSubject avisa as telas em tempo real sempre que um status muda
  private pedidosSubject = new BehaviorSubject<Pedido[]>(this.listaPedidos);
  pedidos$ = this.pedidosSubject.asObservable();

  constructor() {}

  // Função que muda o status do pedido e atualiza todas as telas na hora!
  mudarStatus(pedidoId: number, novoStatus: any) {
    this.listaPedidos = this.listaPedidos.map(p => 
      p.id === pedidoId ? { ...p, status: novoStatus } : p
    );
    this.pedidosSubject.next(this.listaPedidos); // Notifica o Gerente, Cozinha e Motoboy
  }
}