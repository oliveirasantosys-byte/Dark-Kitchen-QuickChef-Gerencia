import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface Pedido {
  id: number;
  cliente: string;
  itens: string;
  status: 'Pendente' | 'Preparando' | 'Pronto' | 'Em Entrega' | 'Entregue' | 'Imprevisto';
  canal: 'iFood' | 'WhatsApp' | 'Balcão';
  valor: number;
  endereco?: string;
}

export interface EntregaHistorico {
  pedidoId: number;
  cliente: string;
  valor: number;
  comissao: number;
  dataHora: Date;
  canal: string;
}

const agora = new Date();
const hj = (h: number, m = 0) => new Date(agora.getFullYear(), agora.getMonth(), agora.getDate(), h, m);
const diasAtras = (d: number, h = 10) => new Date(agora.getTime() - d * 86400000 - h * 3600000);

@Injectable({ providedIn: 'root' })
export class PedidoService {

  readonly COMISSAO_PORCENTO = 15;

  private listaPedidos: Pedido[] = [
    { id: 101, cliente: 'Carlos Silva',  itens: '1x Pizza Calabresa, 1x Coca',  status: 'Pendente',   canal: 'iFood',    valor: 45.00, endereco: 'Rua das Flores, 123, São Paulo SP' },
    { id: 102, cliente: 'Ana Souza',     itens: '2x X-Burguer, 1x Batata',      status: 'Preparando', canal: 'WhatsApp', valor: 62.50, endereco: 'Av. Paulista, 1000, São Paulo SP'  },
    { id: 103, cliente: 'Marcos Lima',   itens: '1x Combo Sushis 20 pçs',       status: 'Pronto',     canal: 'Balcão',   valor: 89.90, endereco: 'Rua Augusta, 500, São Paulo SP'   },
  ];

  // Datas reais de hoje e dias anteriores para os filtros funcionarem
  private _historico: EntregaHistorico[] = [
    { pedidoId: 97, cliente: 'João Mendes',    valor: 52.00, comissao: 7.80,  dataHora: hj(9, 30),      canal: 'iFood'    },
    { pedidoId: 98, cliente: 'Rita Alves',     valor: 38.50, comissao: 5.78,  dataHora: hj(11, 15),     canal: 'WhatsApp' },
    { pedidoId: 99, cliente: 'Paulo Rocha',    valor: 71.00, comissao: 10.65, dataHora: hj(13, 45),     canal: 'iFood'    },
    { pedidoId: 90, cliente: 'Lucia Ferreira', valor: 44.90, comissao: 6.74,  dataHora: diasAtras(1, 9), canal: 'Balcão'  },
    { pedidoId: 88, cliente: 'André Lima',     valor: 93.00, comissao: 13.95, dataHora: diasAtras(3, 8), canal: 'iFood'   },
    { pedidoId: 85, cliente: 'Clara Nunes',    valor: 29.90, comissao: 4.49,  dataHora: diasAtras(5, 14),'canal': 'WhatsApp' },
    { pedidoId: 80, cliente: 'Fábio Torres',   valor: 58.00, comissao: 8.70,  dataHora: diasAtras(10, 10), canal: 'iFood' },
    { pedidoId: 75, cliente: 'Marta Souza',    valor: 42.00, comissao: 6.30,  dataHora: diasAtras(20, 16), canal: 'Balcão'},
  ];

  private pedidosSubject  = new BehaviorSubject<Pedido[]>(this.listaPedidos);
  private historicoSubject = new BehaviorSubject<EntregaHistorico[]>(this._historico);

  pedidos$  = this.pedidosSubject.asObservable();
  historico$ = this.historicoSubject.asObservable();

  mudarStatus(pedidoId: number, novoStatus: any) {
    const pedido = this.listaPedidos.find(p => p.id === pedidoId);

    if (novoStatus === 'Entregue' && pedido) {
      const comissao = +(pedido.valor * this.COMISSAO_PORCENTO / 100).toFixed(2);
      this._historico = [{
        pedidoId: pedido.id,
        cliente:  pedido.cliente,
        valor:    pedido.valor,
        comissao,
        dataHora: new Date(),
        canal:    pedido.canal,
      }, ...this._historico];
      this.historicoSubject.next(this._historico);
    }

    this.listaPedidos = this.listaPedidos.map(p =>
      p.id === pedidoId ? { ...p, status: novoStatus } : p
    );
    this.pedidosSubject.next(this.listaPedidos);
  }

  gerarCodigoColeta(pedidoId: number): string {
    return String((pedidoId * 7919) % 9000 + 1000);
  }

  gerarCodigoEntrega(pedidoId: number): string {
    return String((pedidoId * 6271) % 9000 + 1000);
  }
}