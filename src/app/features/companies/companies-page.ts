import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Company } from '../../core/models/crm.models';
import { INDUSTRIES } from '../../core/models/labels';
import { CrmStore } from '../../core/services/crm-store';
import { DataTable, TableCell, TableColumn, TableRowActions } from '../../shared/ui/data-table';

@Component({
  selector: 'app-companies-page',
  imports: [RouterLink, DataTable, TableCell, TableRowActions],
  templateUrl: './companies-page.html',
})
export class CompaniesPage {
  private readonly store = inject(CrmStore);

  protected readonly industries = INDUSTRIES;
  protected readonly industryFilter = signal('');

  protected readonly rows = computed(() => {
    const industry = this.industryFilter();
    return this.store.companies().filter((c) => !industry || c.industry === industry);
  });

  protected readonly columns: TableColumn<Company>[] = [
    { key: 'name', label: 'Empresa', value: (c) => c.name, sortable: true },
    { key: 'industry', label: 'Setor', value: (c) => c.industry, sortable: true },
    { key: 'size', label: 'Porte', value: (c) => c.size },
    { key: 'city', label: 'Cidade', value: (c) => `${c.city}/${c.state}`, sortable: true },
    { key: 'contacts', label: 'Contatos', value: (c) => this.contactCount(c.id), sortable: true, align: 'right' },
  ];

  protected contactCount(companyId: string): number {
    return this.store.contacts().filter((c) => c.companyId === companyId).length;
  }

  protected setIndustry(value: string): void {
    this.industryFilter.set(value);
  }

  protected remove(company: Company): void {
    if (confirm(`Excluir a empresa "${company.name}"? Contatos e negócios serão mantidos sem empresa.`)) {
      this.store.deleteCompany(company.id);
    }
  }
}
