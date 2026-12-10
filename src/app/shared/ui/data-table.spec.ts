import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DataTable, TableCell, TableColumn, TableRowActions } from './data-table';

interface Row {
  id: string;
  name: string;
  age: number;
}

const ROWS: Row[] = [
  'Zélia', 'André', 'Beatriz', 'Carlos', 'Daniela', 'Eduardo', 'Fábio', 'Gabriela', 'Helena', 'Igor', 'Júlia', 'Kléber',
].map((name, i) => ({ id: `r${i}`, name, age: 20 + i }));

@Component({
  imports: [DataTable, TableCell, TableRowActions],
  template: `
    <app-data-table caption="Pessoas" [columns]="columns" [rows]="rows">
      <ng-template appCell="name" let-row><strong class="custom">{{ row.name }}</strong></ng-template>
      <ng-template appRowActions let-row><button type="button">Abrir {{ row.name }}</button></ng-template>
    </app-data-table>
  `,
})
class HostComponent {
  rows = ROWS;
  columns: TableColumn<Row>[] = [
    { key: 'name', label: 'Nome', value: (r) => r.name, sortable: true },
    { key: 'age', label: 'Idade', value: (r) => r.age, sortable: true, align: 'right' },
  ];
}

describe('DataTable', () => {
  let fixture: ComponentFixture<HostComponent>;
  let el: HTMLElement;

  const names = () => Array.from(el.querySelectorAll('tbody tr td:first-child')).map((td) => td.textContent?.trim());
  const click = async (selector: string, index = 0) => {
    el.querySelectorAll<HTMLElement>(selector)[index].click();
    await fixture.whenStable();
  };
  const type = async (selector: string, value: string) => {
    const input = el.querySelector<HTMLInputElement>(selector)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('paginates with 10 rows per page and navigates between pages', async () => {
    expect(names()).toHaveLength(10);
    expect(el.querySelector('[role=status]')?.textContent).toContain('1–10 de 12');

    await click('.pagination .actions button', 1); // Próxima
    expect(names()).toHaveLength(2);
    expect(el.textContent).toContain('Página 2 de 2');

    await click('.pagination .actions button', 0); // Anterior
    expect(names()).toHaveLength(10);
  });

  it('changes the page size', async () => {
    const select = el.querySelector<HTMLSelectElement>('select')!;
    select.value = '5';
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(names()).toHaveLength(5);
    expect(el.textContent).toContain('Página 1 de 3');
  });

  it('filters ignoring case and accents and resets to the first page', async () => {
    await click('.pagination .actions button', 1);
    await type('input[type=search]', 'andre');
    expect(names()).toEqual(['André']);
    expect(el.textContent).toContain('Página 1 de 1');
  });

  it('shows the empty message when nothing matches', async () => {
    await type('input[type=search]', 'xyz');
    expect(el.querySelector('td.empty')?.textContent).toContain('Nenhum registro encontrado.');
  });

  it('sorts ascending, then descending, with aria-sort feedback', async () => {
    await click('th button.sort', 0);
    expect(names().slice(0, 3)).toEqual(['André', 'Beatriz', 'Carlos']);
    expect(el.querySelector('th')?.getAttribute('aria-sort')).toBe('ascending');

    await click('th button.sort', 0);
    expect(names()[0]).toBe('Zélia');
    expect(el.querySelector('th')?.getAttribute('aria-sort')).toBe('descending');
  });

  it('sorts numeric columns numerically', async () => {
    await click('th button.sort', 1);
    await click('th button.sort', 1);
    expect(names()[0]).toBe('Kléber');
  });

  it('renders custom cell and action templates', () => {
    expect(el.querySelectorAll('strong.custom')).toHaveLength(10);
    expect(el.querySelector('tbody button')?.textContent).toContain('Abrir Zélia');
  });
});
