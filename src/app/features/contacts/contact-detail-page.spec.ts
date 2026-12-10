import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideFakeStorage } from '../../../testing/fake-storage';
import { providePtBr } from '../../../testing/locale';
import { CrmStore } from '../../core/services/crm-store';
import { ContactDetailPage } from './contact-detail-page';

describe('ContactDetailPage', () => {
  async function render(id: string) {
    await TestBed.configureTestingModule({
      imports: [ContactDetailPage],
      providers: [provideRouter([]), provideFakeStorage(), providePtBr],
    }).compileComponents();
    const fixture = TestBed.createComponent(ContactDetailPage);
    fixture.componentRef.setInput('id', id);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement, store: TestBed.inject(CrmStore) };
  }

  it('shows contact data, deals and the activity timeline in reverse chronological order', async () => {
    const { el, store } = await render('p1');
    expect(el.querySelector('h1')?.textContent).toBe('Ana Beatriz Lima');
    expect(el.textContent).toContain('Nimbus Tecnologia');
    expect(el.textContent).toContain('Migração para nuvem');

    const items = el.querySelectorAll('.timeline li');
    expect(items).toHaveLength(store.activitiesOf('p1').length);
    const dates = store.activitiesOf('p1').map((a) => a.date);
    expect([...dates].sort().reverse()).toEqual(dates);
  });

  it('registers a new activity at the top of the timeline', async () => {
    const { fixture, el } = await render('p1');
    const before = el.querySelectorAll('.timeline li').length;

    const title = el.querySelector<HTMLInputElement>('#titulo')!;
    title.value = 'Reunião de fechamento';
    title.dispatchEvent(new Event('input'));
    const date = el.querySelector<HTMLInputElement>('#data')!;
    date.value = '2099-01-01T10:00';
    date.dispatchEvent(new Event('input'));
    el.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    const items = el.querySelectorAll('.timeline li');
    expect(items).toHaveLength(before + 1);
    expect(items[0].textContent).toContain('Reunião de fechamento');
  });

  it('requires a title to register an activity', async () => {
    const { fixture, el } = await render('p1');
    const before = el.querySelectorAll('.timeline li').length;
    el.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    expect(el.querySelectorAll('.timeline li')).toHaveLength(before);
    expect(el.querySelector('.field-error')?.textContent).toBe('Campo obrigatório');
  });

  it('removes an activity', async () => {
    const { fixture, el } = await render('p1');
    const before = el.querySelectorAll('.timeline li').length;
    el.querySelector<HTMLButtonElement>('.timeline li button')!.click();
    await fixture.whenStable();
    expect(el.querySelectorAll('.timeline li')).toHaveLength(before - 1);
  });

  it('shows a not found message for unknown contacts', async () => {
    const { el } = await render('nope');
    expect(el.textContent).toContain('Contato não encontrado');
  });
});
