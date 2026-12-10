import { computed, inject, Injectable, signal } from '@angular/core';
import { createSeedState } from '../data/seed';
import {
  Activity,
  Company,
  Contact,
  CrmState,
  Deal,
  DealStage,
  NewActivity,
  NewCompany,
  NewContact,
  NewDeal,
} from '../models/crm.models';
import {
  computeKpis,
  contactsBySource,
  moveDeal,
  nextId,
  revenueByMonth,
  summarizeStages,
} from '../utils/metrics';
import { CRM_STORAGE, CRM_STORAGE_KEY } from './storage';

function isCrmState(value: unknown): value is CrmState {
  const v = value as Partial<Record<keyof CrmState, unknown>> | null;
  return (
    !!v &&
    Array.isArray(v.companies) &&
    Array.isArray(v.contacts) &&
    Array.isArray(v.deals) &&
    Array.isArray(v.activities)
  );
}

const today = () => new Date().toISOString().slice(0, 10);

/**
 * Single source of truth for the CRM. State lives in a Signal and every mutation is
 * persisted to localStorage, so data survives reloads.
 */
@Injectable({ providedIn: 'root' })
export class CrmStore {
  private readonly storage = inject(CRM_STORAGE);
  private readonly state = signal<CrmState>(this.load());

  readonly companies = computed(() => this.state().companies);
  readonly contacts = computed(() => this.state().contacts);
  readonly deals = computed(() => this.state().deals);
  readonly activities = computed(() => this.state().activities);

  readonly companyById = computed(() => new Map(this.companies().map((c) => [c.id, c])));
  readonly contactById = computed(() => new Map(this.contacts().map((c) => [c.id, c])));

  readonly kpis = computed(() => computeKpis(this.deals()));
  readonly stageSummary = computed(() => summarizeStages(this.deals()));
  readonly monthlyRevenue = computed(() => revenueByMonth(this.deals(), new Date()));
  readonly sources = computed(() => contactsBySource(this.contacts()));

  // ---- Companies ----
  addCompany(data: NewCompany): Company {
    const company: Company = { ...data, id: nextId('e', this.companies()), createdAt: today() };
    this.update((s) => ({ ...s, companies: [...s.companies, company] }));
    return company;
  }

  updateCompany(id: string, data: NewCompany): void {
    this.update((s) => ({ ...s, companies: s.companies.map((c) => (c.id === id ? { ...c, ...data } : c)) }));
  }

  /** Removes the company and detaches it from contacts and deals. */
  deleteCompany(id: string): void {
    this.update((s) => ({
      ...s,
      companies: s.companies.filter((c) => c.id !== id),
      contacts: s.contacts.map((c) => (c.companyId === id ? { ...c, companyId: null } : c)),
      deals: s.deals.map((d) => (d.companyId === id ? { ...d, companyId: null } : d)),
    }));
  }

  // ---- Contacts ----
  addContact(data: NewContact): Contact {
    const contact: Contact = { ...data, id: nextId('p', this.contacts()), createdAt: today() };
    this.update((s) => ({ ...s, contacts: [...s.contacts, contact] }));
    return contact;
  }

  updateContact(id: string, data: NewContact): void {
    this.update((s) => ({ ...s, contacts: s.contacts.map((c) => (c.id === id ? { ...c, ...data } : c)) }));
  }

  /** Removes the contact together with its activities; deals keep existing without a contact. */
  deleteContact(id: string): void {
    this.update((s) => ({
      ...s,
      contacts: s.contacts.filter((c) => c.id !== id),
      activities: s.activities.filter((a) => a.contactId !== id),
      deals: s.deals.map((d) => (d.contactId === id ? { ...d, contactId: null } : d)),
    }));
  }

  // ---- Deals ----
  addDeal(data: NewDeal): Deal {
    const deal: Deal = { ...data, id: nextId('d', this.deals()), createdAt: today() };
    this.update((s) => ({ ...s, deals: [...s.deals, deal] }));
    return deal;
  }

  updateDeal(id: string, data: NewDeal): void {
    this.update((s) => ({ ...s, deals: s.deals.map((d) => (d.id === id ? { ...d, ...data } : d)) }));
  }

  deleteDeal(id: string): void {
    this.update((s) => ({ ...s, deals: s.deals.filter((d) => d.id !== id) }));
  }

  moveDeal(id: string, stage: DealStage, index: number): void {
    this.update((s) => ({ ...s, deals: moveDeal(s.deals, id, stage, index) }));
  }

  // ---- Activities ----
  addActivity(data: NewActivity): Activity {
    const activity: Activity = { ...data, id: nextId('a', this.activities()) };
    this.update((s) => ({ ...s, activities: [...s.activities, activity] }));
    return activity;
  }

  deleteActivity(id: string): void {
    this.update((s) => ({ ...s, activities: s.activities.filter((a) => a.id !== id) }));
  }

  activitiesOf(contactId: string): Activity[] {
    return this.activities()
      .filter((a) => a.contactId === contactId)
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  // ---- Maintenance ----
  /** Restores the sample dataset. */
  reset(): void {
    this.update(() => createSeedState());
  }

  private update(fn: (state: CrmState) => CrmState): void {
    const next = fn(this.state());
    this.state.set(next);
    try {
      this.storage.setItem(CRM_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage can be full or blocked; the in-memory state keeps working.
    }
  }

  private load(): CrmState {
    try {
      const raw = this.storage.getItem(CRM_STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isCrmState(parsed)) return parsed;
      }
    } catch {
      // Corrupted storage falls back to the sample dataset.
    }
    return createSeedState();
  }
}
