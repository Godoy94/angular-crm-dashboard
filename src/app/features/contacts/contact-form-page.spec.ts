import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideFakeStorage } from '../../../testing/fake-storage';
import { CrmStore } from '../../core/services/crm-store';
import { ContactFormPage } from './contact-form-page';

describe('ContactFormPage', () => {
  async function render(id?: string) {
    await TestBed.configureTestingModule({
      imports: [ContactFormPage],
      providers: [provideRouter([]), provideFakeStorage()],
    }).compileComponents();
    const fixture = TestBed.createComponent(ContactFormPage);
    if (id) fixture.componentRef.setInput('id', id);
    await fixture.whenStable();
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    return { fixture, el: fixture.nativeElement as HTMLElement, store: TestBed.inject(CrmStore), navigate };
  }

  const fill = (el: HTMLElement, selector: string, value: string) => {
    const input = el.querySelector<HTMLInputElement>(selector)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  };

  it('shows validation errors and does not save an invalid form', async () => {
    const { fixture, el, store } = await render();
    const total = store.contacts().length;

    el.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    const errors = Array.from(el.querySelectorAll('.field-error')).map((e) => e.textContent);
    expect(errors).toContain('Campo obrigatório');
    expect(store.contacts()).toHaveLength(total);
  });

  it('validates e-mail and phone formats', async () => {
    const { fixture, el } = await render();
    fill(el, '#nome', 'Maria Souza');
    fill(el, '#email', 'invalido');
    fill(el, '#telefone', '123');
    el.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    const errors = Array.from(el.querySelectorAll('.field-error')).map((e) => e.textContent);
    expect(errors).toEqual(['E-mail inválido', 'Formato inválido']);
  });

  it('creates a contact and navigates to its page', async () => {
    const { fixture, el, store, navigate } = await render();
    const total = store.contacts().length;

    fill(el, '#nome', 'Maria Souza');
    fill(el, '#email', 'maria@empresa.com');
    fill(el, '#telefone', '(11) 98765-4321');
    el.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(store.contacts()).toHaveLength(total + 1);
    const created = store.contacts().at(-1)!;
    expect(created).toMatchObject({ name: 'Maria Souza', email: 'maria@empresa.com', companyId: null });
    expect(navigate).toHaveBeenCalledWith(['/contatos', created.id]);
  });

  it('loads an existing contact for editing and saves changes', async () => {
    const { fixture, el, store, navigate } = await render('p1');
    expect(el.querySelector('h1')?.textContent).toBe('Editar contato');
    expect(el.querySelector<HTMLInputElement>('#nome')!.value).toBe('Ana Beatriz Lima');

    fill(el, '#cargo', 'CTO');
    el.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(store.contactById().get('p1')?.role).toBe('CTO');
    expect(navigate).toHaveBeenCalledWith(['/contatos', 'p1']);
  });
});
