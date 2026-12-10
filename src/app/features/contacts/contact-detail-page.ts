import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ActivityType } from '../../core/models/crm.models';
import { ACTIVITY_TYPES, STAGE_LABELS, STATUS_LABELS } from '../../core/models/labels';
import { CrmStore } from '../../core/services/crm-store';
import { FormField } from '../../shared/ui/form-field';

/** Current local date-time formatted for `<input type="datetime-local">`. */
function nowLocal(): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

@Component({
  selector: 'app-contact-detail-page',
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe, DatePipe, FormField],
  templateUrl: './contact-detail-page.html',
  styleUrl: './contact-detail-page.scss',
})
export class ContactDetailPage {
  private readonly store = inject(CrmStore);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  readonly id = input.required<string>();

  protected readonly activityTypes = ACTIVITY_TYPES;
  protected readonly stageLabels = STAGE_LABELS;
  protected readonly statusLabels = STATUS_LABELS;

  protected readonly contact = computed(() => this.store.contactById().get(this.id()));
  protected readonly company = computed(() => {
    const companyId = this.contact()?.companyId;
    return companyId ? this.store.companyById().get(companyId) : undefined;
  });
  protected readonly deals = computed(() => this.store.deals().filter((d) => d.contactId === this.id()));
  protected readonly timeline = computed(() => {
    this.store.activities(); // re-evaluate when activities change
    return this.store.activitiesOf(this.id());
  });

  protected readonly form = this.fb.nonNullable.group({
    type: ['ligacao' as ActivityType, Validators.required],
    title: ['', [Validators.required, Validators.minLength(3)]],
    notes: [''],
    date: [nowLocal(), Validators.required],
  });

  protected typeInfo(type: ActivityType) {
    return ACTIVITY_TYPES.find((t) => t.id === type) ?? ACTIVITY_TYPES[3];
  }

  protected addActivity(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { type, title, notes, date } = this.form.getRawValue();
    this.store.addActivity({ contactId: this.id(), type, title, notes, date });
    this.form.reset({ type, title: '', notes: '', date: nowLocal() });
  }

  protected removeActivity(id: string): void {
    this.store.deleteActivity(id);
  }

  protected remove(): void {
    const contact = this.contact();
    if (contact && confirm(`Excluir o contato "${contact.name}" e seu histórico de atividades?`)) {
      this.store.deleteContact(contact.id);
      void this.router.navigate(['/contatos']);
    }
  }
}
