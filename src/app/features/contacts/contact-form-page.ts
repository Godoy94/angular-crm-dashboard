import { Component, computed, effect, inject, input } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ContactSource, ContactStatus, NewContact } from '../../core/models/crm.models';
import { CONTACT_SOURCES, CONTACT_STATUSES } from '../../core/models/labels';
import { CrmStore } from '../../core/services/crm-store';
import { FormField } from '../../shared/ui/form-field';

@Component({
  selector: 'app-contact-form-page',
  imports: [ReactiveFormsModule, RouterLink, FormField],
  templateUrl: './contact-form-page.html',
})
export class ContactFormPage {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(CrmStore);
  private readonly router = inject(Router);

  /** Route param (`:id/editar`), bound through withComponentInputBinding. */
  readonly id = input<string>();

  protected readonly companies = this.store.companies;
  protected readonly statuses = CONTACT_STATUSES;
  protected readonly sources = CONTACT_SOURCES;
  protected readonly editing = computed(() => !!this.id());

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.pattern(/^$|^\(?\d{2}\)?\s?9?\d{4}-?\d{4}$/)]],
    role: [''],
    companyId: [''],
    status: ['lead' as ContactStatus, Validators.required],
    source: ['Site' as ContactSource, Validators.required],
  });

  constructor() {
    effect(() => {
      const id = this.id();
      const contact = id ? this.store.contactById().get(id) : undefined;
      if (contact) {
        this.form.patchValue({ ...contact, companyId: contact.companyId ?? '' });
      }
    });
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { companyId, ...rest } = this.form.getRawValue();
    const data: NewContact = { ...rest, companyId: companyId || null };
    const id = this.id();
    if (id) {
      this.store.updateContact(id, data);
      void this.router.navigate(['/contatos', id]);
    } else {
      const created = this.store.addContact(data);
      void this.router.navigate(['/contatos', created.id]);
    }
  }
}
