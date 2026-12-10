import { Routes } from '@angular/router';

export const CONTACTS_ROUTES: Routes = [
  {
    path: '',
    title: 'Contatos | CRM',
    loadComponent: () => import('./contacts-page').then((m) => m.ContactsPage),
  },
  {
    path: 'novo',
    title: 'Novo contato | CRM',
    loadComponent: () => import('./contact-form-page').then((m) => m.ContactFormPage),
  },
  {
    path: ':id/editar',
    title: 'Editar contato | CRM',
    loadComponent: () => import('./contact-form-page').then((m) => m.ContactFormPage),
  },
  {
    path: ':id',
    title: 'Contato | CRM',
    loadComponent: () => import('./contact-detail-page').then((m) => m.ContactDetailPage),
  },
];
