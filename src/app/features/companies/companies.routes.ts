import { Routes } from '@angular/router';

export const COMPANIES_ROUTES: Routes = [
  {
    path: '',
    title: 'Empresas | CRM',
    loadComponent: () => import('./companies-page').then((m) => m.CompaniesPage),
  },
  {
    path: 'novo',
    title: 'Nova empresa | CRM',
    loadComponent: () => import('./company-form-page').then((m) => m.CompanyFormPage),
  },
  {
    path: ':id/editar',
    title: 'Editar empresa | CRM',
    loadComponent: () => import('./company-form-page').then((m) => m.CompanyFormPage),
  },
];
