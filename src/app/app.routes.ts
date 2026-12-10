import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Dashboard | CRM',
    loadComponent: () => import('./features/dashboard/dashboard-page').then((m) => m.DashboardPage),
  },
  {
    path: 'contatos',
    loadChildren: () => import('./features/contacts/contacts.routes').then((m) => m.CONTACTS_ROUTES),
  },
  {
    path: 'empresas',
    loadChildren: () => import('./features/companies/companies.routes').then((m) => m.COMPANIES_ROUTES),
  },
  {
    path: 'pipeline',
    title: 'Pipeline | CRM',
    loadComponent: () => import('./features/pipeline/pipeline-page').then((m) => m.PipelinePage),
  },
  { path: '**', redirectTo: '' },
];
