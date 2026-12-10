import { Provider } from '@angular/core';
import { CRM_STORAGE } from '../app/core/services/storage';

export class FakeStorage {
  readonly data = new Map<string, string>();

  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }

  removeItem(key: string): void {
    this.data.delete(key);
  }
}

/** Provides an isolated in-memory storage so specs never touch the real localStorage. */
export function provideFakeStorage(storage = new FakeStorage()): Provider {
  return { provide: CRM_STORAGE, useValue: storage };
}
