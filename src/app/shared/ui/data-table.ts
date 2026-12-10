import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, contentChildren, Directive, input, signal, TemplateRef, inject } from '@angular/core';

export interface TableColumn<T> {
  key: string;
  label: string;
  /** Plain value used for search and sorting (and rendered when there is no custom cell). */
  value: (row: T) => string | number;
  sortable?: boolean;
  align?: 'left' | 'right';
}

/** Custom cell template: `<ng-template appCell="status" let-row>...</ng-template>` */
@Directive({ selector: 'ng-template[appCell]' })
export class TableCell {
  readonly name = input.required<string>({ alias: 'appCell' });
  readonly template = inject(TemplateRef);
}

/** Row actions template: `<ng-template appRowActions let-row>...</ng-template>` */
@Directive({ selector: 'ng-template[appRowActions]' })
export class TableRowActions {
  readonly template = inject(TemplateRef);
}

type SortDirection = 'asc' | 'desc';

const normalize = (value: string | number) =>
  String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

@Component({
  selector: 'app-data-table',
  imports: [NgTemplateOutlet],
  templateUrl: './data-table.html',
  styleUrl: './data-table.scss',
})
export class DataTable<T extends { id: string }> {
  private static nextUid = 0;
  protected readonly uid = `tabela-${DataTable.nextUid++}`;

  readonly columns = input.required<TableColumn<T>[]>();
  readonly rows = input.required<T[]>();
  readonly caption = input.required<string>();
  readonly searchLabel = input('Buscar');
  readonly searchPlaceholder = input('Digite para filtrar...');
  readonly emptyMessage = input('Nenhum registro encontrado.');

  protected readonly cells = contentChildren(TableCell);
  protected readonly actions = contentChildren(TableRowActions);

  protected readonly search = signal('');
  protected readonly sortKey = signal<string | null>(null);
  protected readonly sortDirection = signal<SortDirection>('asc');
  protected readonly pageSize = signal(10);
  private readonly requestedPage = signal(1);
  protected readonly pageSizes = [5, 10, 25];

  protected readonly actionsTemplate = computed(() => this.actions()[0]?.template ?? null);

  protected readonly filtered = computed(() => {
    const term = normalize(this.search()).trim();
    const columns = this.columns();
    const rows = this.rows();
    if (!term) return rows;
    return rows.filter((row) => columns.some((c) => normalize(c.value(row)).includes(term)));
  });

  protected readonly sorted = computed(() => {
    const key = this.sortKey();
    const column = this.columns().find((c) => c.key === key);
    const rows = this.filtered();
    if (!column) return rows;
    const factor = this.sortDirection() === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => {
      const va = column.value(a);
      const vb = column.value(b);
      if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * factor;
      return String(va).localeCompare(String(vb), 'pt-BR', { sensitivity: 'base' }) * factor;
    });
  });

  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.sorted().length / this.pageSize())));
  protected readonly page = computed(() => Math.min(this.requestedPage(), this.totalPages()));

  protected readonly visibleRows = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.sorted().slice(start, start + this.pageSize());
  });

  protected readonly rangeLabel = computed(() => {
    const total = this.sorted().length;
    if (total === 0) return '0 registros';
    const start = (this.page() - 1) * this.pageSize() + 1;
    const end = Math.min(total, start + this.pageSize() - 1);
    return `${start}–${end} de ${total}`;
  });

  protected cellTemplate(key: string): TemplateRef<unknown> | null {
    return this.cells().find((c) => c.name() === key)?.template ?? null;
  }

  protected ariaSort(column: TableColumn<T>): 'ascending' | 'descending' | 'none' | null {
    if (!column.sortable) return null;
    if (this.sortKey() !== column.key) return 'none';
    return this.sortDirection() === 'asc' ? 'ascending' : 'descending';
  }

  protected toggleSort(column: TableColumn<T>): void {
    if (this.sortKey() === column.key) {
      this.sortDirection.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortKey.set(column.key);
      this.sortDirection.set('asc');
    }
    this.requestedPage.set(1);
  }

  protected onSearch(value: string): void {
    this.search.set(value);
    this.requestedPage.set(1);
  }

  protected onPageSize(value: string): void {
    this.pageSize.set(Number(value));
    this.requestedPage.set(1);
  }

  protected goTo(page: number): void {
    this.requestedPage.set(Math.max(1, Math.min(page, this.totalPages())));
  }
}
