import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { TestBed } from '@angular/core/testing';
import { provideFakeStorage } from '../../../testing/fake-storage';
import { providePtBr } from '../../../testing/locale';
import { Deal } from '../../core/models/crm.models';
import { CrmStore } from '../../core/services/crm-store';
import { PipelinePage } from './pipeline-page';

describe('PipelinePage', () => {
  async function render() {
    await TestBed.configureTestingModule({
      imports: [PipelinePage],
      providers: [provideFakeStorage(), providePtBr],
    }).compileComponents();
    const fixture = TestBed.createComponent(PipelinePage);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement, store: TestBed.inject(CrmStore) };
  }

  const column = (el: HTMLElement, label: string) =>
    Array.from(el.querySelectorAll<HTMLElement>('.column')).find((c) => c.querySelector('h2')?.textContent === label)!;

  it('renders one column per stage with deal count and total value', async () => {
    const { el, store } = await render();
    expect(el.querySelectorAll('.column')).toHaveLength(6);

    const proposta = column(el, 'Proposta');
    const summary = store.stageSummary().find((s) => s.stage === 'proposta')!;
    expect(proposta.querySelectorAll('.deal')).toHaveLength(summary.count);
    expect(proposta.querySelector('.column-total')?.textContent?.replace(/\s/g, ' ')).toContain('R$ 362.000');
  });

  it('moves a deal between columns through the keyboard-friendly select and updates totals', async () => {
    const { fixture, el, store } = await render();
    const deal = store.deals().find((d) => d.stage === 'prospeccao')!;

    const select = el.querySelector<HTMLSelectElement>(`#mover-${deal.id}`)!;
    select.value = 'negociacao';
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();

    expect(store.deals().find((d) => d.id === deal.id)?.stage).toBe('negociacao');
    expect(column(el, 'Negociação').textContent).toContain(deal.title);
    expect(column(el, 'Prospecção').textContent).not.toContain(deal.title);
  });

  it('handles a CDK drop event by moving the deal to the target stage and index', async () => {
    const { fixture, el, store } = await render();
    const deal = store.deals().find((d) => d.stage === 'prospeccao')!;

    const event = { item: { data: deal }, currentIndex: 0 } as unknown as CdkDragDrop<Deal[]>;
    (fixture.componentInstance as unknown as { drop: (e: CdkDragDrop<Deal[]>, s: string) => void }).drop(event, 'ganho');
    await fixture.whenStable();

    const moved = store.deals().filter((d) => d.stage === 'ganho')[0];
    expect(moved.id).toBe(deal.id);
    expect(column(el, 'Ganho').querySelector('.deal h3')?.textContent).toBe(deal.title);
  });

  it('creates a deal through the dialog form', async () => {
    const { fixture, el, store } = await render();
    const total = store.deals().length;

    el.querySelector<HTMLButtonElement>('.page-header .btn--primary')!.click();
    await fixture.whenStable();
    const set = (selector: string, value: string) => {
      const input = el.querySelector<HTMLInputElement>(selector)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    set('#negocio-titulo', 'Novo contrato anual');
    set('#negocio-valor', '25000');
    el.querySelector<HTMLFormElement>('dialog form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(store.deals()).toHaveLength(total + 1);
    expect(store.deals().at(-1)).toMatchObject({ title: 'Novo contrato anual', value: 25000, stage: 'prospeccao' });
  });

  it('rejects a deal without value', async () => {
    const { fixture, el, store } = await render();
    const total = store.deals().length;
    el.querySelector<HTMLButtonElement>('.page-header .btn--primary')!.click();
    el.querySelector<HTMLFormElement>('dialog form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    expect(store.deals()).toHaveLength(total);
    expect(el.querySelector('dialog .field-error')).not.toBeNull();
  });
});
