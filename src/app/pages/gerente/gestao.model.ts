export type Periodo = 'hoje' | 'semana';

export type AbaGestao = 'canais' | 'desempenho' | 'custos';

export interface MetricasFinanceiras {
  faturamento: number;
  lucro: number;
  ticketMedio: number;
  custoInsumos: number;
  faturamentoAnterior: number;
}

export interface MetricasOperacionais {
  tempoPreparo: number;
  tempoEsperaMotoboy: number;
  taxaCancelamento: number;
}

export interface PedidosPorCanal {
  ifood: number;
  rappi: number;
  proprio: number;
}

export interface GestaoState {
  periodo: Periodo;
  abaAtiva: AbaGestao;
  financeiro: MetricasFinanceiras;
  operacional: MetricasOperacionais;
  canais: PedidosPorCanal;
  evolucaoPreparo: number[];
  evolucaoDias: string[];
  topInsumos: { labels: string[]; valores: number[] };
}