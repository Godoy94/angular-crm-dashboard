import { CurrencyPipe, DatePipe, PercentPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ChartConfiguration } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';
import { STAGES, STAGE_LABELS } from '../../core/models/labels';
import { CrmStore } from '../../core/services/crm-store';

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 });

@Component({
  selector: 'app-dashboard-page',
  imports: [BaseChartDirective, CurrencyPipe, PercentPipe, DatePipe, RouterLink],
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.scss',
})
export class DashboardPage {
  private readonly store = inject(CrmStore);

  protected readonly kpis = this.store.kpis;
  protected readonly contactCount = computed(() => this.store.contacts().length);
  protected readonly companyCount = computed(() => this.store.companies().length);
  protected readonly stageLabels = STAGE_LABELS;

  protected readonly recentActivities = computed(() =>
    [...this.store.activities()]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 6)
      .map((a) => ({ ...a, contact: this.store.contactById().get(a.contactId)?.name ?? 'Contato removido' })),
  );

  protected readonly topDeals = computed(() =>
    this.store
      .deals()
      .filter((d) => d.stage !== 'ganho' && d.stage !== 'perdido')
      .sort((a, b) => b.value - a.value)
      .slice(0, 5),
  );

  protected readonly revenueChart = computed<ChartConfiguration<'bar'>['data']>(() => {
    const months = this.store.monthlyRevenue();
    return {
      labels: months.map((m) => m.label),
      datasets: [
        { label: 'Receita ganha', data: months.map((m) => m.total), backgroundColor: '#3b5bdb', borderRadius: 6 },
      ],
    };
  });

  protected readonly stageChart = computed<ChartConfiguration<'bar'>['data']>(() => {
    const summary = this.store.stageSummary();
    return {
      labels: STAGES.map((s) => s.label),
      datasets: [
        {
          label: 'Valor por etapa',
          data: summary.map((s) => s.total),
          backgroundColor: STAGES.map((s) => s.color),
          borderRadius: 6,
        },
      ],
    };
  });

  protected readonly sourceChart = computed<ChartConfiguration<'doughnut'>['data']>(() => {
    const sources = this.store.sources();
    return {
      labels: sources.map((s) => s.source),
      datasets: [
        {
          data: sources.map((s) => s.count),
          backgroundColor: ['#3b5bdb', '#0ea5e9', '#f59e0b', '#16a34a', '#8b5cf6'],
        },
      ],
    };
  });

  protected readonly moneyAxisOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (ctx) => ` ${brl.format(Number(ctx.parsed.y))}` } },
    },
    scales: { y: { beginAtZero: true, ticks: { callback: (v) => `R$ ${compact.format(Number(v))}` } } },
  };

  protected readonly doughnutOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom' } },
  };
}
