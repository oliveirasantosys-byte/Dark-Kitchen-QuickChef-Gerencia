import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PedidoService, Pedido } from '../../services/pedido';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-motoboy',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './motoboy.html',
  styleUrls: ['./motoboy.css']
})
export class Motoboy implements OnInit, OnDestroy {
  pedidosParaColeta: Pedido[] = [];   // status === 'Pronto'
  pedidosEmEntrega: Pedido[] = [];    // status === 'Em Entrega'
  private sub!: Subscription;

  // Modal de imprevisto
  modalImprevistoAberto = false;
  pedidoImprevisto: Pedido | null = null;
  motivoImprevisto = '';

  private readonly pedidoService = inject(PedidoService);

  constructor() {}

  ngOnInit() {
    this.sub = this.pedidoService.pedidos$.subscribe((pedidos: Pedido[]) => {
      this.pedidosParaColeta = pedidos.filter(p => p.status === 'Pronto');
      this.pedidosEmEntrega  = pedidos.filter(p => p.status === 'Em Entrega');
    });
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }

  // Pega o pedido do balcão e inicia entrega
  pegarEntrega(pedido: Pedido): void {
    this.pedidoService.mudarStatus(pedido.id, 'Em Entrega');
  }

  // Confirma entrega ao cliente
  confirmarEntrega(pedido: Pedido): void {
    this.pedidoService.mudarStatus(pedido.id, 'Entregue');
  }

  // Modal de imprevisto
  abrirImprevisto(pedido: Pedido): void {
    this.pedidoImprevisto = pedido;
    this.motivoImprevisto = '';
    this.modalImprevistoAberto = true;
  }

  fecharImprevisto(): void {
    this.modalImprevistoAberto = false;
    this.pedidoImprevisto = null;
  }

  reportarImprevisto(): void {
    // Futuramente pode enviar pro service/backend
    console.log(`Imprevisto no pedido #${this.pedidoImprevisto?.id}: ${this.motivoImprevisto}`);
    this.fecharImprevisto();
  }

  // Helpers de canal
  getCanalClass(canal: string): string {
    const map: Record<string, string> = {
      'iFood':    'canal-ifood',
      'WhatsApp': 'canal-whatsapp',
      'Balcão':   'canal-balcao',
    };
    return map[canal] || '';
  }
}