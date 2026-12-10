import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Deal, DealStage, NewDeal } from '../../core/models/crm.models';
import { STAGES } from '../../core/models/labels';
import { CrmStore } from '../../core/services/crm-store';
import { FormField } from '../../shared/ui/form-field';

const todayIso = () => new Date().toISOString().slice(0, 10);

/** Modal form to create or edit a deal. Open it with `open()` or `open(deal)`. */
@Component({
  selector: 'app-deal-dialog',
  imports: [ReactiveFormsModule, FormField],
  templateUrl: './deal-dialog.html',
})
export class DealDialog {
  private readonly fb = inject(FormBuilder);
  private readonly store = inject(CrmStore);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly stages = STAGES;
  protected readonly companies = this.store.companies;
  protected readonly contacts = this.store.contacts;
  protected readonly editingId = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    value: [0, [Validators.required, Validators.min(1)]],
    stage: ['prospeccao' as DealStage, Validators.required],
    companyId: [''],
    contactId: [''],
    expectedCloseDate: [todayIso(), Validators.required],
  });

  open(deal?: Deal): void {
    this.editingId.set(deal?.id ?? null);
    this.form.reset(
      deal
        ? { ...deal, companyId: deal.companyId ?? '', contactId: deal.contactId ?? '' }
        : { title: '', value: 0, stage: 'prospeccao', companyId: '', contactId: '', expectedCloseDate: todayIso() },
    );
    const el = this.dialog().nativeElement;
    // showModal is missing in some non-browser environments (jsdom).
    if (typeof el.showModal === 'function') el.showModal();
    else el.setAttribute('open', '');
  }

  protected close(): void {
    const el = this.dialog().nativeElement;
    if (typeof el.close === 'function') el.close();
    else el.removeAttribute('open');
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { companyId, contactId, ...rest } = this.form.getRawValue();
    const data: NewDeal = { ...rest, companyId: companyId || null, contactId: contactId || null };
    const id = this.editingId();
    if (id) this.store.updateDeal(id, data);
    else this.store.addDeal(data);
    this.close();
  }
}
