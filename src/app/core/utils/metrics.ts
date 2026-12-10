import { Contact, Deal, DealStage } from '../models/crm.models';
import { OPEN_STAGES, STAGES } from '../models/labels';

export interface StageSummary {
  stage: DealStage;
  count: number;
  total: number;
}

export interface Kpis {
  wonRevenue: number;
  openPipeline: number;
  winRate: number;
  averageTicket: number;
  openDeals: number;
}

const sum = (deals: Deal[]) => deals.reduce((acc, d) => acc + d.value, 0);

export function summarizeStages(deals: Deal[]): StageSummary[] {
  return STAGES.map(({ id }) => {
    const inStage = deals.filter((d) => d.stage === id);
    return { stage: id, count: inStage.length, total: sum(inStage) };
  });
}

export function computeKpis(deals: Deal[]): Kpis {
  const won = deals.filter((d) => d.stage === 'ganho');
  const lost = deals.filter((d) => d.stage === 'perdido');
  const open = deals.filter((d) => OPEN_STAGES.includes(d.stage));
  const closed = won.length + lost.length;
  return {
    wonRevenue: sum(won),
    openPipeline: sum(open),
    winRate: closed === 0 ? 0 : won.length / closed,
    averageTicket: won.length === 0 ? 0 : sum(won) / won.length,
    openDeals: open.length,
  };
}

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export interface MonthlyRevenue {
  key: string;
  label: string;
  total: number;
}

/** Won revenue grouped by the month of the expected close date, for the last `months` months ending at `now`. */
export function revenueByMonth(deals: Deal[], now: Date, months = 6): MonthlyRevenue[] {
  const buckets: MonthlyRevenue[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    buckets.push({ key, label: `${MONTHS[d.getMonth()]}/${String(d.getFullYear()).slice(-2)}`, total: 0 });
  }
  for (const deal of deals) {
    if (deal.stage !== 'ganho') continue;
    const bucket = buckets.find((b) => b.key === deal.expectedCloseDate.slice(0, 7));
    if (bucket) bucket.total += deal.value;
  }
  return buckets;
}

export function contactsBySource(contacts: Contact[]): { source: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const c of contacts) counts.set(c.source, (counts.get(c.source) ?? 0) + 1);
  return [...counts.entries()].map(([source, count]) => ({ source, count })).sort((a, b) => b.count - a.count);
}

/** Moves a deal to `toStage` at `toIndex` among the deals of that stage, keeping the others' relative order. */
export function moveDeal(deals: Deal[], dealId: string, toStage: DealStage, toIndex: number): Deal[] {
  const deal = deals.find((d) => d.id === dealId);
  if (!deal) return deals;

  const rest = deals.filter((d) => d.id !== dealId);
  const stageDeals = rest.filter((d) => d.stage === toStage);
  const index = Math.max(0, Math.min(toIndex, stageDeals.length));
  const moved: Deal = { ...deal, stage: toStage };

  if (index >= stageDeals.length) {
    const last = stageDeals[stageDeals.length - 1];
    const insertAt = last ? rest.indexOf(last) + 1 : rest.length;
    return [...rest.slice(0, insertAt), moved, ...rest.slice(insertAt)];
  }
  const insertAt = rest.indexOf(stageDeals[index]);
  return [...rest.slice(0, insertAt), moved, ...rest.slice(insertAt)];
}

export function nextId(prefix: string, items: { id: string }[]): string {
  const max = items.reduce((acc, item) => {
    const n = Number(item.id.slice(prefix.length));
    return Number.isFinite(n) && item.id.startsWith(prefix) ? Math.max(acc, n) : acc;
  }, 0);
  return `${prefix}${max + 1}`;
}
