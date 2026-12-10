import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CrmStore } from './core/services/crm-store';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly store = inject(CrmStore);
  protected readonly menuOpen = signal(false);

  protected readonly links = [
    { path: '/', label: 'Dashboard', icon: '📊', exact: true },
    { path: '/pipeline', label: 'Pipeline', icon: '🧭', exact: false },
    { path: '/contatos', label: 'Contatos', icon: '👤', exact: false },
    { path: '/empresas', label: 'Empresas', icon: '🏢', exact: false },
  ];

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  protected resetData(): void {
    if (confirm('Restaurar os dados de exemplo? Suas alterações serão perdidas.')) {
      this.store.reset();
    }
  }
}
