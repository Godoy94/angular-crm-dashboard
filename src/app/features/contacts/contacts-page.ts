import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Contact, ContactStatus } from '../../core/models/crm.models';
import { CONTACT_STATUSES, STATUS_LABELS } from '../../core/models/labels';
import { CrmStore } from '../../core/services/crm-store';
import { DataTable, TableCell, TableColumn, TableRowActions } from '../../shared/ui/data-table';

@Component({
  selector: 'app-contacts-page',
  imports: [RouterLink, DataTable, TableCell, TableRowActions],
  templateUrl: './contacts-page.html',
})
export class ContactsPage {
  private readonly store = inject(CrmStore);

  protected readonly statuses = CONTACT_STATUSES;
  protected readonly statusFilter = signal<ContactStatus | ''>('');

  protected readonly rows = computed(() => {
    const status = this.statusFilter();
    return this.store.contacts().filter((c) => !status || c.status === status);
  });

  protected readonly columns: TableColumn<Contact>[] = [
    { key: 'name', label: 'Nome', value: (c) => c.name, sortable: true },
    { key: 'company', label: 'Empresa', value: (c) => this.companyName(c), sortable: true },
    { key: 'role', label: 'Cargo', value: (c) => c.role, sortable: true },
    { key: 'email', label: 'E-mail', value: (c) => c.email },
    { key: 'status', label: 'Status', value: (c) => STATUS_LABELS[c.status], sortable: true },
    { key: 'source', label: 'Origem', value: (c) => c.source, sortable: true },
  ];

  protected companyName(contact: Contact): string {
    return (contact.companyId && this.store.companyById().get(contact.companyId)?.name) || '—';
  }

  protected statusLabel(status: ContactStatus): string {
    return STATUS_LABELS[status];
  }

  protected setStatus(value: string): void {
    this.statusFilter.set(value as ContactStatus | '');
  }

  protected remove(contact: Contact): void {
    if (confirm(`Excluir o contato "${contact.name}" e seu histórico de atividades?`)) {
      this.store.deleteContact(contact.id);
    }
  }
}
