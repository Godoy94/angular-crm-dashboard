import { CurrencyPipe, DatePipe } from '@angular/common';
import { CdkDrag, CdkDragDrop, CdkDragPlaceholder, CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop';
import { Component, computed, inject, viewChild } from '@angular/core';
import { Deal, DealStage } from '../../core/models/crm.models';
import { OPEN_STAGES, STAGES } from '../../core/models/labels';
import { CrmStore } from '../../core/services/crm-store';
import { DealDialog } from './deal-dialog';

@Component({
  selector: 'app-pipeline-page',
  imports: [CdkDropListGroup, CdkDropList, CdkDrag, CdkDragPlaceholder, CurrencyPipe, DatePipe, DealDialog],
  templateUrl: './pipeline-page.html',
  styleUrl: './pipeline-page.scss',
})
export class PipelinePage {
  private readonly store = inject(CrmStore);
  private readonly dealDialog = viewChild.required(DealDialog);

  protected readonly stages = STAGES;

  protected readonly columns = computed(() =>
    STAGES.map((stage) => {
      const deals = this.store.deals().filter((d) => d.stage === stage.id);
      return { ...stage, deals, total: deals.reduce((sum, d) => sum + d.value, 0) };
    }),
  );

  protected readonly openTotal = computed(() =>
    this.columns()
      .filter((c) => OPEN_STAGES.includes(c.id))
      .reduce((sum, c) => sum + c.total, 0),
  );

  protected companyName(deal: Deal): string {
    return (deal.companyId && this.store.companyById().get(deal.companyId)?.name) || 'Sem empresa';
  }

  protected contactName(deal: Deal): string | null {
    return (deal.contactId && this.store.contactById().get(deal.contactId)?.name) || null;
  }

  protected drop(event: CdkDragDrop<Deal[]>, stage: DealStage): void {
    const deal = event.item.data as Deal;
    this.store.moveDeal(deal.id, stage, event.currentIndex);
  }

  /** Keyboard-friendly alternative to dragging. */
  protected moveTo(deal: Deal, stage: string): void {
    this.store.moveDeal(deal.id, stage as DealStage, Number.MAX_SAFE_INTEGER);
  }

  protected newDeal(): void {
    this.dealDialog().open();
  }

  protected edit(deal: Deal): void {
    this.dealDialog().open(deal);
  }

  protected remove(deal: Deal): void {
    if (confirm(`Excluir o negócio "${deal.title}"?`)) this.store.deleteDeal(deal.id);
  }
}
