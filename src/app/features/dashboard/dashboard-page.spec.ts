import { Directive, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { provideFakeStorage } from '../../../testing/fake-storage';
import { providePtBr } from '../../../testing/locale';
import { CrmStore } from '../../core/services/crm-store';
import { DashboardPage } from './dashboard-page';

// eslint-disable-next-line @angular-eslint/directive-selector -- must match the selector of ng2-charts' directive
@Directive({ selector: 'canvas[baseChart]' })
class ChartStub {
  readonly data = input<unknown>();
  readonly options = input<unknown>();
  readonly type = input<unknown>();
}

describe('DashboardPage', () => {
  async function render() {
    await TestBed.configureTestingModule({
      imports: [DashboardPage],
      providers: [provideRouter([]), provideFakeStorage(), providePtBr],
    })
      // jsdom has no canvas: the chart directive is replaced by a no-op so the rest of the page can be tested.
      .overrideComponent(DashboardPage, { remove: { imports: [BaseChartDirective] }, add: { imports: [ChartStub] } })
      .compileComponents();
    const fixture = TestBed.createComponent(DashboardPage);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement, store: TestBed.inject(CrmStore) };
  }

  const text = (el: HTMLElement, testId: string) =>
    el.querySelector(`[data-testid=${testId}]`)?.textContent?.replace(/\s/g, ' ').trim();

  it('shows KPIs computed from the store', async () => {
    const { el, store } = await render();
    const kpis = store.kpis();
    expect(text(el, 'kpi-won')).toBe('R$ 765.000');
    expect(kpis.wonRevenue).toBe(765000);
    expect(text(el, 'kpi-win-rate')).toBe('80%');
    expect(text(el, 'kpi-contacts')).toBe(String(store.contacts().length));
  });

  it('reacts to store changes', async () => {
    const { fixture, el, store } = await render();
    const deal = store.deals().find((d) => d.stage === 'negociacao')!;
    store.moveDeal(deal.id, 'ganho', 0);
    await fixture.whenStable();
    expect(text(el, 'kpi-won')).not.toBe('R$ 765.000');
  });

  it('lists the biggest open deals and recent activities', async () => {
    const { el } = await render();
    const top = el.querySelectorAll('#top-negocios + ul li');
    expect(top).toHaveLength(5);
    expect(top[0].textContent).toContain('Painel de investimentos');
    expect(el.querySelectorAll('#atividades + ul li')).toHaveLength(6);
  });

  it('renders three accessible chart canvases', async () => {
    const { el } = await render();
    const canvases = el.querySelectorAll('canvas[role=img]');
    expect(canvases).toHaveLength(3);
  });
});
