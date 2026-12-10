import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideFakeStorage } from '../../../testing/fake-storage';
import { CrmStore } from '../../core/services/crm-store';
import { CompanyFormPage } from './company-form-page';

describe('CompanyFormPage', () => {
  async function render(id?: string) {
    await TestBed.configureTestingModule({
      imports: [CompanyFormPage],
      providers: [provideRouter([]), provideFakeStorage()],
    }).compileComponents();
    const fixture = TestBed.createComponent(CompanyFormPage);
    if (id) fixture.componentRef.setInput('id', id);
    await fixture.whenStable();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    return { fixture, el: fixture.nativeElement as HTMLElement, store: TestBed.inject(CrmStore), navigate };
  }

  const fill = (el: HTMLElement, selector: string, value: string) => {
    const input = el.querySelector<HTMLInputElement>(selector)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  };

  it('requires name and city', async () => {
    const { fixture, el, store } = await render();
    const total = store.companies().length;
    el.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    expect(el.querySelectorAll('.field-error').length).toBe(2);
    expect(store.companies()).toHaveLength(total);
  });

  it('rejects an invalid website', async () => {
    const { fixture, el } = await render();
    fill(el, '#site', 'site-sem-protocolo');
    el.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    expect(el.textContent).toContain('Formato inválido');
  });

  it('creates a company and returns to the list', async () => {
    const { fixture, el, store, navigate } = await render();
    const total = store.companies().length;
    fill(el, '#nome', 'Nova Empresa');
    fill(el, '#cidade', 'Cotia');
    el.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    expect(store.companies()).toHaveLength(total + 1);
    expect(store.companies().at(-1)).toMatchObject({ name: 'Nova Empresa', city: 'Cotia' });
    expect(navigate).toHaveBeenCalledWith(['/empresas']);
  });

  it('edits an existing company', async () => {
    const { fixture, el, store } = await render('e1');
    expect(el.querySelector<HTMLInputElement>('#nome')!.value).toBe('Nimbus Tecnologia');
    fill(el, '#cidade', 'Campinas');
    el.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    expect(store.companyById().get('e1')?.city).toBe('Campinas');
  });
});
