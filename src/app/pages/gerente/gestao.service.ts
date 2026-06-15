import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, interval, Subscription } from 'rxjs';
import { GestaoState, Periodo, AbaGestao } from './gestao.model';

const ESTADO_INICIAL: GestaoState = {
  periodo: 'hoje',
  abaAtiva: 'canais',
  financeiro: {
    faturamento: 4850.0,
    lucro: 2037.0,
    ticketMedio: 42.5,
    custoInsumos: 1250.0,
    faturamentoAnterior: 4320.0,
  },
  operacional: {
    tempoPreparo: 27,
    tempoEsperaMotoboy: 12,
    taxaCancelamento: 8.5,
  },
  canais: { ifood: 145, rappi: 98, proprio: 67 },
  evolucaoPreparo: [24, 25, 26, 27, 28, 27, 26],
  evolucaoDias: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
  topInsumos: {
    labels: ['Frango', 'Queijo', 'Pão Artesanal', 'Carne', 'Tomate'],
    valores: [450, 380, 320, 290, 210],
  },
};

@Injectable({ providedIn: 'root' })
export class GestaoService implements OnDestroy {
  private readonly _state$ = new BehaviorSubject<GestaoState>(
    structuredClone(ESTADO_INICIAL)
  );
  readonly state$ = this._state$.asObservable();

  private _timer?: Subscription;

  iniciarAtualizacaoTempoReal(): void {
    this._timer = interval(10_000).subscribe(() => this._simularVariacao());
  }

  pararAtualizacao(): void {
    this._timer?.unsubscribe();
  }

  alternarPeriodo(): void {
    const atual = this._state$.value;
    const novoPeriodo: Periodo = atual.periodo === 'hoje' ? 'semana' : 'hoje';

    const financeiro =
      novoPeriodo === 'hoje'
        ? { ...ESTADO_INICIAL.financeiro }
        : {
            faturamento: 32450.0,
            lucro: 13629.0,
            ticketMedio: 104.68,
            custoInsumos: 8750.0,
            faturamentoAnterior: 30000.0,
          };

    this._state$.next({ ...atual, periodo: novoPeriodo, financeiro });
  }

  mudarAba(aba: AbaGestao): void {
    this._state$.next({ ...this._state$.value, abaAtiva: aba });
  }

  private _simularVariacao(): void {
    const s = this._state$.value;

    const fin = { ...s.financeiro };
    fin.faturamento = +(fin.faturamento + (Math.random() - 0.5) * 80).toFixed(2);
    fin.lucro = +(fin.lucro + (Math.random() - 0.5) * 40).toFixed(2);
    fin.ticketMedio = +(fin.ticketMedio + (Math.random() - 0.5) * 1.5).toFixed(2);
    fin.custoInsumos = +(fin.custoInsumos + (Math.random() - 0.5) * 20).toFixed(2);

    const op = { ...s.operacional };
    op.tempoPreparo = +Math.max(18, Math.min(35, op.tempoPreparo + (Math.random() - 0.5) * 1.2)).toFixed(1);
    op.tempoEsperaMotoboy = +Math.max(5, Math.min(20, op.tempoEsperaMotoboy + (Math.random() - 0.5) * 0.8)).toFixed(1);
    op.taxaCancelamento = +Math.max(4, Math.min(18, op.taxaCancelamento + (Math.random() - 0.5) * 0.5)).toFixed(1);

    const novaEvolucao = [...s.evolucaoPreparo.slice(-6), Math.round(op.tempoPreparo)];

    let canais = { ...s.canais };
    if (Math.random() > 0.7) {
      canais = {
        ifood: canais.ifood + Math.floor(Math.random() * 3),
        rappi: canais.rappi + Math.floor(Math.random() * 2),
        proprio: canais.proprio + Math.floor(Math.random() * 2),
      };
    }

    this._state$.next({
      ...s,
      financeiro: fin,
      operacional: op,
      canais,
      evolucaoPreparo: novaEvolucao,
    });
  }

  ngOnDestroy(): void {
    this.pararAtualizacao();
  }
}