import { TestBed } from '@angular/core/testing';
import { FakeStorage, provideFakeStorage } from '../../../testing/fake-storage';
import { createSeedState } from '../data/seed';
import { CrmStore } from './crm-store';
import { CRM_STORAGE_KEY } from './storage';

function setup(storage = new FakeStorage()) {
  TestBed.configureTestingModule({ providers: [provideFakeStorage(storage)] });
  return { store: TestBed.inject(CrmStore), storage };
}

const newCompany = {
  name: 'Acme',
  industry: 'Tecnologia',
  size: '11-50' as const,
  city: 'Cotia',
  state: 'SP',
  website: '',
};

const newContact = {
  name: 'Maria Teste',
  email: 'maria@teste.com',
  phone: '',
  role: 'CEO',
  companyId: null,
  status: 'lead' as const,
  source: 'Site' as const,
};

describe('CrmStore', () => {
  it('starts with the sample dataset when storage is empty', () => {
    const { store } = setup();
    const seed = createSeedState();
    expect(store.contacts()).toHaveLength(seed.contacts.length);
    expect(store.deals().length).toBeGreaterThan(0);
  });

  it('restores persisted state and falls back to the seed when storage is corrupted', () => {
    const storage = new FakeStorage();
    storage.setItem(
      CRM_STORAGE_KEY,
      JSON.stringify({ companies: [], contacts: [], deals: [], activities: [] }),
    );
    expect(setup(storage).store.contacts()).toEqual([]);

    TestBed.resetTestingModule();
    const broken = new FakeStorage();
    broken.setItem(CRM_STORAGE_KEY, '{not json');
    expect(setup(broken).store.contacts().length).toBeGreaterThan(0);

    TestBed.resetTestingModule();
    const wrongShape = new FakeStorage();
    wrongShape.setItem(CRM_STORAGE_KEY, JSON.stringify({ foo: 1 }));
    expect(setup(wrongShape).store.companies().length).toBeGreaterThan(0);
  });

  it('persists every mutation to storage', () => {
    const { store, storage } = setup();
    const company = store.addCompany(newCompany);
    const saved = JSON.parse(storage.getItem(CRM_STORAGE_KEY)!);
    expect(saved.companies.some((c: { id: string }) => c.id === company.id)).toBe(true);
  });

  it('adds, updates and deletes companies, detaching related records', () => {
    const { store } = setup();
    const company = store.addCompany(newCompany);
    const contact = store.addContact({ ...newContact, companyId: company.id });
    const deal = store.addDeal({
      title: 'Negócio',
      value: 1000,
      stage: 'prospeccao',
      companyId: company.id,
      contactId: contact.id,
      expectedCloseDate: '2027-01-01',
    });

    store.updateCompany(company.id, { ...newCompany, name: 'Acme 2' });
    expect(store.companyById().get(company.id)?.name).toBe('Acme 2');

    store.deleteCompany(company.id);
    expect(store.companyById().has(company.id)).toBe(false);
    expect(store.contactById().get(contact.id)?.companyId).toBeNull();
    expect(store.deals().find((d) => d.id === deal.id)?.companyId).toBeNull();
  });

  it('deletes a contact together with its activities and unlinks its deals', () => {
    const { store } = setup();
    const contact = store.addContact(newContact);
    store.addActivity({ contactId: contact.id, type: 'nota', title: 'Teste', notes: '', date: '2026-12-01T10:00' });
    const deal = store.addDeal({
      title: 'Negócio',
      value: 10,
      stage: 'proposta',
      companyId: null,
      contactId: contact.id,
      expectedCloseDate: '2027-01-01',
    });

    store.deleteContact(contact.id);

    expect(store.activitiesOf(contact.id)).toEqual([]);
    expect(store.deals().find((d) => d.id === deal.id)?.contactId).toBeNull();
  });

  it('updates contacts', () => {
    const { store } = setup();
    const contact = store.addContact(newContact);
    store.updateContact(contact.id, { ...newContact, status: 'cliente' });
    expect(store.contactById().get(contact.id)?.status).toBe('cliente');
  });

  it('returns activities of a contact ordered from newest to oldest', () => {
    const { store } = setup();
    const contact = store.addContact(newContact);
    store.addActivity({ contactId: contact.id, type: 'ligacao', title: 'Antiga', notes: '', date: '2026-01-01T09:00' });
    store.addActivity({ contactId: contact.id, type: 'email', title: 'Nova', notes: '', date: '2026-06-01T09:00' });
    expect(store.activitiesOf(contact.id).map((a) => a.title)).toEqual(['Nova', 'Antiga']);
  });

  it('moves deals between stages and updates KPIs and stage totals', () => {
    const { store } = setup();
    const deal = store.deals().find((d) => d.stage === 'negociacao')!;
    const before = store.kpis();

    store.moveDeal(deal.id, 'ganho', 0);

    expect(store.deals().find((d) => d.id === deal.id)?.stage).toBe('ganho');
    expect(store.kpis().wonRevenue).toBe(before.wonRevenue + deal.value);
    expect(store.kpis().openPipeline).toBe(before.openPipeline - deal.value);
    expect(store.stageSummary().find((s) => s.stage === 'ganho')?.total).toBe(store.kpis().wonRevenue);
  });

  it('updates and deletes deals', () => {
    const { store } = setup();
    const deal = store.deals()[0];
    store.updateDeal(deal.id, { ...deal, value: 1 });
    expect(store.deals().find((d) => d.id === deal.id)?.value).toBe(1);
    store.deleteDeal(deal.id);
    expect(store.deals().some((d) => d.id === deal.id)).toBe(false);
  });

  it('resets to the sample dataset', () => {
    const { store } = setup();
    const total = store.contacts().length;
    store.addContact(newContact);
    expect(store.contacts()).toHaveLength(total + 1);
    store.reset();
    expect(store.contacts()).toHaveLength(total);
  });

  it('keeps working in memory when storage throws', () => {
    const storage = new FakeStorage();
    storage.setItem = () => {
      throw new Error('quota');
    };
    const { store } = setup(storage);
    expect(() => store.addCompany(newCompany)).not.toThrow();
  });
});
