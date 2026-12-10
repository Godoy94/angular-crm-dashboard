import { InjectionToken } from '@angular/core';

/** Storage used to persist the CRM state. Overridable in tests. */
export const CRM_STORAGE = new InjectionToken<Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>>('CRM_STORAGE', {
  providedIn: 'root',
  factory: () => localStorage,
});

export const CRM_STORAGE_KEY = 'angular-crm-dashboard:v1';
