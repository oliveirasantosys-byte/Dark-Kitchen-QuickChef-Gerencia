import { TrustUrlPipe } from '../../shared/trust-url.pipe';
import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { PedidoService, Pedido, EntregaHistorico } from '../../services/pedido';
import { Subscription } from 'rxjs';

export type FiltroFaturamento = 'hoje' | 'semana' | 'mes';

@Component({
  selector: 'app-motoboy',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TrustUrlPipe],
  templateUrl: './motoboy.html',
  styleUrls: ['./motoboy.css']
})
export class Motoboy implements OnInit, OnDestroy {
  pedidosParaColeta: Pedido[] = [];
  pedidosEmEntrega:  Pedido[] = [];
  historico: EntregaHistorico[] = [];

  filtroStats: 'todos' | 'balcao' | 'transito' = 'todos';
  private subs: Subscription[] = [];

  telaAtiva: 'entregas' | 'perfil' = 'entregas';

  readonly perfil = {
    nome:      'Bruno Oliveira',
    matricula: 'MB-2024-041',
    telefone:  '(11) 99812-3456',
    moto:      'Honda CG 160',
    placa:     'BRA-2E19',
    ano:       2022,
    cor:       'Vermelha',
    cnh:       'A — validade 12/2028',
  };

  filtroFaturamento: FiltroFaturamento = 'hoje';

  // Modal coleta — exibe código para simulação
  modalColetaAberto    = false;
  pedidoColetando: Pedido | null = null;
  codigoColetaExibido  = '';   // código visível na tela (simulação)
  codigoColetaDigitado = '';
  codigoColetaErro     = false;

  // Modal entrega — exibe código para simulação
  modalEntregaAberto     = false;
  pedidoEntregando: Pedido | null = null;
  codigoEntregaExibido   = '';  // código visível na tela (simulação)
  codigoEntregaDigitado  = '';
  codigoEntregaErro      = false;

  modalMapaAberto = false;
  pedidoMapa: Pedido | null = null;

  modalImprevistoAberto = false;
  pedidoImprevisto: Pedido | null = null;
  motivoImprevisto = '';

  readonly motivosImprevisto = [
    'Endereço errado', 'Cliente ausente',
    'Acidente', 'Veículo com problema',
    'Pedido danificado', 'Outro',
  ];

  readonly pedidoService = inject(PedidoService);

  ngOnInit() {
    this.subs.push(
      this.pedidoService.pedidos$.subscribe(pedidos => {
        this.pedidosParaColeta = pedidos.filter(p => p.status === 'Pronto');
        this.pedidosEmEntrega  = pedidos.filter(p => p.status === 'Em Entrega');
      }),
      this.pedidoService.historico$.subscribe(h => this.historico = h),
    );
  }

  ngOnDestroy() { this.subs.forEach(s => s.unsubscribe()); }

  get mostrarBalcao():   boolean { return this.filtroStats === 'todos' || this.filtroStats === 'balcao'; }
  get mostrarTransito(): boolean { return this.filtroStats === 'todos' || this.filtroStats === 'transito'; }

  setFiltroStats(f: 'todos' | 'balcao' | 'transito') {
    this.filtroStats = this.filtroStats === f ? 'todos' : f;
  }

  // ── Faturamento ──────────────────────────────────────
  get entregasFiltradas(): EntregaHistorico[] {
    const agora = new Date();
    const inicioDia   = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
    const inicioSemana = new Date(agora.getTime() - 7 * 24 * 60 * 60 * 1000);
    const inicioMes   = new Date(agora.getFullYear(), agora.getMonth(), 1);

    return this.historico.filter(e => {
      const d = new Date(e.dataHora);
      if (this.filtroFaturamento === 'hoje')   return d >= inicioDia;
      if (this.filtroFaturamento === 'semana') return d >= inicioSemana;
      return d >= inicioMes;
    });
  }

  get totalEntregas(): number { return this.entregasFiltradas.length; }
  get totalFaturado(): number { return this.entregasFiltradas.reduce((s, e) => s + e.comissao, 0); }
  get ticketMedio():   number { return this.totalEntregas ? this.totalFaturado / this.totalEntregas : 0; }

  // ── Modal coleta (simulação: exibe código na tela) ───
  abrirModalColeta(pedido: Pedido) {
    this.pedidoColetando      = pedido;
    this.codigoColetaExibido  = '1234';
    this.codigoColetaDigitado = '';
    this.codigoColetaErro     = false;
    this.modalColetaAberto    = true;
    if ('vibrate' in navigator) navigator.vibrate(60);
  }

  confirmarColeta() {
    if (this.codigoColetaDigitado.trim() !== this.codigoColetaExibido) {
      this.codigoColetaErro = true;
      if ('vibrate' in navigator) navigator.vibrate([80, 40, 80]);
      return;
    }
    this.pedidoService.mudarStatus(this.pedidoColetando!.id, 'Em Entrega');
    this.modalColetaAberto = false;
    this.pedidoColetando   = null;
    if ('vibrate' in navigator) navigator.vibrate(120);
  }

  fecharModalColeta() { this.modalColetaAberto = false; this.pedidoColetando = null; }

  // ── Modal entrega (simulação: exibe código na tela) ──
  abrirModalEntrega(pedido: Pedido) {
    this.pedidoEntregando       = pedido;
    this.codigoEntregaExibido   = '1234';
    this.codigoEntregaDigitado  = '';
    this.codigoEntregaErro      = false;
    this.modalEntregaAberto     = true;
    if ('vibrate' in navigator) navigator.vibrate(60);
  }

  confirmarEntrega() {
    if (this.codigoEntregaDigitado.trim() !== this.codigoEntregaExibido) {
      this.codigoEntregaErro = true;
      if ('vibrate' in navigator) navigator.vibrate([80, 40, 80]);
      return;
    }
    this.pedidoService.mudarStatus(this.pedidoEntregando!.id, 'Entregue');
    this.modalEntregaAberto = false;
    this.pedidoEntregando   = null;
    if ('vibrate' in navigator) navigator.vibrate(200);
  }

  fecharModalEntrega() { this.modalEntregaAberto = false; this.pedidoEntregando = null; }

  // ── Modal mapa ───────────────────────────────────────
  abrirMapa(pedido: Pedido) { this.pedidoMapa = pedido; this.modalMapaAberto = true; }
  fecharMapa() { this.modalMapaAberto = false; this.pedidoMapa = null; }

  getMapaSrc(pedido: Pedido): string {
    const destino = encodeURIComponent(pedido.endereco ?? pedido.cliente + ' São Paulo SP');
    return `https://maps.google.com/maps?q=${destino}&output=embed`;
  }

  abrirMapsExterno(pedido: Pedido) {
    const destino = encodeURIComponent(pedido.endereco ?? pedido.cliente + ' São Paulo SP');
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${destino}&travelmode=driving`, '_blank');
  }

  // ── Imprevisto ───────────────────────────────────────
  abrirImprevisto(pedido: Pedido) { this.pedidoImprevisto = pedido; this.motivoImprevisto = ''; this.modalImprevistoAberto = true; }
  fecharImprevisto() { this.modalImprevistoAberto = false; this.pedidoImprevisto = null; }
  reportarImprevisto(): void{
      if (!this.pedidoImprevisto) return;
  this.pedidoService.mudarStatus(this.pedidoImprevisto.id, 'Imprevisto');
  console.warn(`Imprevisto #${this.pedidoImprevisto.id}: ${this.motivoImprevisto}`);
  this.fecharImprevisto();}
 
  getCanalClass(canal: string): string {
    const map: Record<string, string> = { 'iFood': 'canal-ifood', 'WhatsApp': 'canal-whatsapp', 'Balcão': 'canal-balcao' };
    return map[canal] || '';
  }

  formatarHora(data: Date): string { return new Date(data).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); }
  formatarData(data: Date): string { return new Date(data).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }); }
}