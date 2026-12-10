import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideFakeStorage } from '../../../testing/fake-storage';
import { CrmStore } from '../../core/services/crm-store';
import { ContactsPage } from './contacts-page';

describe('ContactsPage', () => {
  async function render() {
    await TestBed.configureTestingModule({
      imports: [ContactsPage],
      providers: [provideRouter([]), provideFakeStorage()],
    }).compileComponents();
    const fixture = TestBed.createComponent(ContactsPage);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement, store: TestBed.inject(CrmStore) };
  }

  it('lists contacts with company and status badge', async () => {
    const { el, store } = await render();
    expect(el.querySelectorAll('tbody tr')).toHaveLength(10); // first page
    expect(el.querySelector('h1')?.textContent).toBe('Contatos');
    expect(el.textContent).toContain(`${store.contacts().length} contatos`);
    expect(el.querySelector('.badge')).not.toBeNull();
    expect(el.textContent).toContain('Nimbus Tecnologia');
  });

  it('filters by status', async () => {
    const { fixture, el, store } = await render();
    const select = el.querySelector<HTMLSelectElement>('#filtro-status')!;
    select.value = 'inativo';
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();

    const inactive = store.contacts().filter((c) => c.status === 'inativo').length;
    expect(el.querySelectorAll('tbody tr')).toHaveLength(inactive);
    expect(el.textContent).toContain(`${inactive} contatos`);
  });

  it('deletes a contact after confirmation', async () => {
    const { fixture, el, store } = await render();
    const total = store.contacts().length;
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    el.querySelector<HTMLButtonElement>('tbody .btn--danger')!.click();
    await fixture.whenStable();

    expect(store.contacts()).toHaveLength(total - 1);
  });

  it('keeps the contact when the confirmation is cancelled', async () => {
    const { el, store } = await render();
    const total = store.contacts().length;
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    el.querySelector<HTMLButtonElement>('tbody .btn--danger')!.click();
    expect(store.contacts()).toHaveLength(total);
  });
});
