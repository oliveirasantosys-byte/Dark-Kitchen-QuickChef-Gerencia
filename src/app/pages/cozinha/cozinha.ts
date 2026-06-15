import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PedidoService, Pedido } from '../../services/pedido';
import { Subscription } from 'rxjs';

type Filtro = 'Todos' | 'Pendente' | 'Preparando' | 'Pronto';

@Component({
  selector: 'app-cozinha',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cozinha.html',
  styleUrls: ['./cozinha.css']
})
export class Cozinha implements OnInit, OnDestroy {
  todosPedidos: Pedido[] = [];
  pedidosFiltrados: Pedido[] = [];
  filtroAtivo: Filtro = 'Todos';
  private sub!: Subscription;

  // Modal de histórico (simplificado — futuramente pode vir do service)
  modalHistoricoAberto = false;
  pedidoHistorico: Pedido | null = null;

  // Modal de avanço de status
  modalAvancaAberto = false;
  pedidoSelecionado: Pedido | null = null;

  private readonly pedidoService = inject(PedidoService);

  constructor() {}

  ngOnInit() {
    this.sub = this.pedidoService.pedidos$.subscribe((pedidos: Pedido[]) => {
      this.todosPedidos = pedidos.filter(
        p => p.status === 'Pendente' || p.status === 'Preparando' || p.status === 'Pronto'
      );
      this.aplicarFiltro();
    });
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }

  // ===== FILTROS =====
  filtros: Filtro[] = ['Todos', 'Pendente', 'Preparando', 'Pronto'];

  setFiltro(filtro: Filtro) {
    this.filtroAtivo = filtro;
    this.aplicarFiltro();
  }

  private aplicarFiltro() {
    if (this.filtroAtivo === 'Todos') {
      this.pedidosFiltrados = [...this.todosPedidos];
    } else {
      this.pedidosFiltrados = this.todosPedidos.filter(p => p.status === this.filtroAtivo);
    }
  }

  contarPor(status: string): number {
    if (status === 'Todos') return this.todosPedidos.length;
    return this.todosPedidos.filter(p => p.status === status).length;
  }

  // ===== STATUS HELPERS =====
  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      'Pendente': 'status-pendente',
      'Preparando': 'status-preparando',
      'Pronto': 'status-pronto',
    };
    return map[status] || '';
  }

  getStatusIcon(status: string): string {
    const map: Record<string, string> = {
      'Pendente': '🟡',
      'Preparando': '🟠',
      'Pronto': '🟢',
    };
    return map[status] || '';
  }

  proximoStatus(status: string): string | null {
    const fluxo: Record<string, string> = {
      'Pendente': 'Preparando',
      'Preparando': 'Pronto',
    };
    return fluxo[status] ?? null;
  }

  podeAvancar(pedido: Pedido): boolean {
    return this.proximoStatus(pedido.status) !== null;
  }

  // ===== MODAL HISTÓRICO =====
  abrirHistorico(pedido: Pedido) {
    this.pedidoHistorico = pedido;
    this.modalHistoricoAberto = true;
  }

  fecharHistorico() {
    this.modalHistoricoAberto = false;
    this.pedidoHistorico = null;
  }

  // ===== MODAL AVANÇAR STATUS =====
  abrirAvancar(pedido: Pedido) {
    this.pedidoSelecionado = pedido;
    this.modalAvancaAberto = true;
  }

  fecharAvancar() {
    this.modalAvancaAberto = false;
    this.pedidoSelecionado = null;
  }

  confirmarAvanco() {
    if (!this.pedidoSelecionado) return;
    const proximo = this.proximoStatus(this.pedidoSelecionado.status);
    if (proximo) {
      this.pedidoService.mudarStatus(this.pedidoSelecionado.id, proximo);
    }
    this.fecharAvancar();
  }

  // ===== CANAL BADGE =====
  getCanalClass(canal: string): string {
    const map: Record<string, string> = {
      'iFood': 'canal-ifood',
      'WhatsApp': 'canal-whatsapp',
      'Balcão': 'canal-balcao',
    };
    return map[canal] || '';
  }
}