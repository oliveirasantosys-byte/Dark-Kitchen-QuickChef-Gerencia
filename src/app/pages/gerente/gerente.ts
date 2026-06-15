import {
  Component,
  OnInit,
  OnDestroy,
  AfterViewInit,
  ViewChild,
  ElementRef,
  ChangeDetectionStrategy,
  inject,
} from '@angular/core';
import { AsyncPipe, CommonModule, CurrencyPipe, DecimalPipe } from '@angular/common';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Chart, registerables } from 'chart.js';

import { GestaoService } from './gestao.service';
import { GestaoState, AbaGestao } from './gestao.model';

Chart.register(...registerables);

@Component({
  selector: 'app-gerente',
  standalone: true,
  imports: [CommonModule, AsyncPipe, CurrencyPipe, DecimalPipe],
  templateUrl: './gerente.html',
  styleUrls: ['./gerente.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Gerente implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('canaisCanvas')    private canaisRef!:     ElementRef<HTMLCanvasElement>;
  @ViewChild('desempenhoCanvas') private desempenhoRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('custosCanvas')    private custosRef!:     ElementRef<HTMLCanvasElement>;

  private readonly gestaoService = inject(GestaoService);
  readonly state$: Observable<GestaoState> = this.gestaoService.state$;

  private _canaisChart?:     Chart;
  private _desempenhoChart?: Chart;
  private _custosChart?:     Chart;
  private readonly _destroy$ = new Subject<void>();

  // Cores do design system QuickChef
  private readonly COR_ACCENT    = '#e07b39';
  private readonly COR_RAPPI     = '#c45a3a';
  private readonly COR_PROPRIO   = '#5a9e78';
  private readonly COR_GRID      = '#23282e';
  private readonly COR_TICK      = '#7a8390';

  constructor() {}

  ngOnInit(): void {
    this.gestaoService.iniciarAtualizacaoTempoReal();
  }

  ngAfterViewInit(): void {
    this.state$
      .pipe(takeUntil(this._destroy$))
      .subscribe((s) => this._sincronizarGraficos(s));
  }

  ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
    this.gestaoService.pararAtualizacao();
    this._canaisChart?.destroy();
    this._desempenhoChart?.destroy();
    this._custosChart?.destroy();
  }

  // ── Delegação para o service ─────────────────────────
  alternarPeriodo(): void { this.gestaoService.alternarPeriodo(); }
  mudarAba(aba: AbaGestao): void { this.gestaoService.mudarAba(aba); }

  // ── Helpers de cálculo (usados no template) ──────────
  variacao(atual: number, anterior: number): string {
    return (((atual / anterior) - 1) * 100).toFixed(0);
  }

  margem(lucro: number, faturamento: number): string {
    return ((lucro / faturamento) * 100).toFixed(0);
  }

  // ── Sincronização de gráficos ────────────────────────
  private _sincronizarGraficos(s: GestaoState): void {
    if (s.abaAtiva === 'canais')      this._atualizarCanais(s);
    if (s.abaAtiva === 'desempenho')  this._atualizarDesempenho(s);
    if (s.abaAtiva === 'custos')      this._atualizarCustos(s);
  }

  private _atualizarCanais(s: GestaoState): void {
    const canvas = this.canaisRef?.nativeElement;
    if (!canvas) return;

    const dados = [s.canais.ifood, s.canais.rappi, s.canais.proprio];

    if (this._canaisChart) {
      this._canaisChart.data.datasets[0].data = dados;
      this._canaisChart.update('none');
      return;
    }

    this._canaisChart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['iFood', 'Rappi', 'App Próprio'],
        datasets: [{
          data: dados,
          backgroundColor: [this.COR_ACCENT, this.COR_RAPPI, this.COR_PROPRIO],
          borderWidth: 0,
          hoverOffset: 6,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#111418',
            borderColor: '#23282e',
            borderWidth: 1,
            titleColor: '#e8e8e8',
            bodyColor: '#7a8390',
            callbacks: {
              label: (ctx) => ` ${ctx.label}: ${ctx.parsed} pedidos`,
            },
          },
        },
      },
    });
  }

  private _atualizarDesempenho(s: GestaoState): void {
    const canvas = this.desempenhoRef?.nativeElement;
    if (!canvas) return;

    if (this._desempenhoChart) {
      this._desempenhoChart.data.datasets[0].data = [...s.evolucaoPreparo];
      this._desempenhoChart.data.labels = [...s.evolucaoDias];
      this._desempenhoChart.update('none');
      return;
    }

    this._desempenhoChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: [...s.evolucaoDias],
        datasets: [{
          label: 'Tempo médio (min)',
          data: [...s.evolucaoPreparo],
          borderColor: this.COR_ACCENT,
          backgroundColor: 'rgba(224,123,57,0.08)',
          fill: true,
          tension: 0.35,
          pointBackgroundColor: this.COR_ACCENT,
          pointRadius: 4,
          pointHoverRadius: 6,
          borderWidth: 2,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#111418',
            borderColor: '#23282e',
            borderWidth: 1,
            titleColor: '#e8e8e8',
            bodyColor: '#7a8390',
          },
        },
        scales: {
          y: {
            grid: { color: this.COR_GRID },
            ticks: { color: this.COR_TICK, font: { size: 11 } },
          },
          x: {
            grid: { display: false },
            ticks: { color: this.COR_TICK, font: { size: 11 } },
          },
        },
      },
    });
  }

  private _atualizarCustos(s: GestaoState): void {
    const canvas = this.custosRef?.nativeElement;
    if (!canvas) return;

    if (this._custosChart) {
      this._custosChart.data.datasets[0].data = [...s.topInsumos.valores];
      this._custosChart.update('none');
      return;
    }

    this._custosChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: [...s.topInsumos.labels],
        datasets: [{
          label: 'Custo (R$)',
          data: [...s.topInsumos.valores],
          backgroundColor: this.COR_ACCENT,
          borderRadius: 6,
          borderSkipped: false,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#111418',
            borderColor: '#23282e',
            borderWidth: 1,
            titleColor: '#e8e8e8',
            bodyColor: '#7a8390',
            callbacks: {
              label: (ctx) => ` R$ ${(ctx.parsed.y as number).toFixed(2)}`,
            },
          },
        },
        scales: {
          y: {
            grid: { color: this.COR_GRID },
            ticks: {
              color: this.COR_TICK,
              font: { size: 11 },
              callback: (v) => `R$ ${v}`,
            },
          },
          x: {
            grid: { display: false },
            ticks: { color: this.COR_TICK, font: { size: 11 } },
          },
        },
      },
    });
  }
}