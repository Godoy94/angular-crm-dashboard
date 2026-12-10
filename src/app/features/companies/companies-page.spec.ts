import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideFakeStorage } from '../../../testing/fake-storage';
import { CrmStore } from '../../core/services/crm-store';
import { CompaniesPage } from './companies-page';

describe('CompaniesPage', () => {
  async function render() {
    await TestBed.configureTestingModule({
      imports: [CompaniesPage],
      providers: [provideRouter([]), provideFakeStorage()],
    }).compileComponents();
    const fixture = TestBed.createComponent(CompaniesPage);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement, store: TestBed.inject(CrmStore) };
  }

  it('lists companies with their contact count', async () => {
    const { el, store } = await render();
    expect(el.querySelectorAll('tbody tr')).toHaveLength(store.companies().length);
    const firstRow = el.querySelector('tbody tr')!;
    expect(firstRow.textContent).toContain('Nimbus Tecnologia');
    expect(firstRow.textContent).toContain('São Paulo/SP');
  });

  it('filters by industry', async () => {
    const { fixture, el } = await render();
    const select = el.querySelector<HTMLSelectElement>('#filtro-setor')!;
    select.value = 'Varejo';
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(el.querySelectorAll('tbody tr')).toHaveLength(2);
  });

  it('deletes a company after confirmation', async () => {
    const { fixture, el, store } = await render();
    const total = store.companies().length;
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    el.querySelector<HTMLButtonElement>('tbody .btn--danger')!.click();
    await fixture.whenStable();
    expect(store.companies()).toHaveLength(total - 1);
  });
});
