import { Component, computed, effect, inject, input } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CompanySize, NewCompany } from '../../core/models/crm.models';
import { BRAZILIAN_STATES, COMPANY_SIZES, INDUSTRIES } from '../../core/models/labels';
import { CrmStore } from '../../core/services/crm-store';
import { FormField } from '../../shared/ui/form-field';

@Component({
  selector: 'app-company-form-page',
  imports: [ReactiveFormsModule, RouterLink, FormField],
  templateUrl: './company-form-page.html',
})
export class CompanyFormPage {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(CrmStore);
  private readonly router = inject(Router);

  readonly id = input<string>();

  protected readonly industries = INDUSTRIES;
  protected readonly sizes = COMPANY_SIZES;
  protected readonly states = BRAZILIAN_STATES;
  protected readonly editing = computed(() => !!this.id());

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    industry: [INDUSTRIES[0], Validators.required],
    size: ['11-50' as CompanySize, Validators.required],
    city: ['', Validators.required],
    state: ['SP', Validators.required],
    website: ['', [Validators.pattern(/^$|^https?:\/\/.+\..+/)]],
  });

  constructor() {
    effect(() => {
      const id = this.id();
      const company = id ? this.store.companyById().get(id) : undefined;
      if (company) this.form.patchValue(company);
    });
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const data: NewCompany = this.form.getRawValue();
    const id = this.id();
    if (id) this.store.updateCompany(id, data);
    else this.store.addCompany(data);
    void this.router.navigate(['/empresas']);
  }
}
