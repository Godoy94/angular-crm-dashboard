import { Contact, Deal } from '../models/crm.models';
import {
  computeKpis,
  contactsBySource,
  moveDeal,
  nextId,
  revenueByMonth,
  summarizeStages,
} from './metrics';

const deal = (id: string, stage: Deal['stage'], value: number, expectedCloseDate = '2026-12-10'): Deal => ({
  id,
  title: id,
  value,
  stage,
  companyId: null,
  contactId: null,
  expectedCloseDate,
  createdAt: '2026-01-01',
});

describe('metrics', () => {
  const deals = [
    deal('a', 'prospeccao', 1000),
    deal('b', 'proposta', 3000),
    deal('c', 'ganho', 5000, '2026-11-20'),
    deal('d', 'ganho', 1000, '2026-12-02'),
    deal('e', 'perdido', 700),
  ];

  it('summarizes count and total per stage, including empty stages', () => {
    const summary = summarizeStages(deals);
    expect(summary).toHaveLength(6);
    expect(summary.find((s) => s.stage === 'ganho')).toEqual({ stage: 'ganho', count: 2, total: 6000 });
    expect(summary.find((s) => s.stage === 'negociacao')).toEqual({ stage: 'negociacao', count: 0, total: 0 });
  });

  it('computes KPIs', () => {
    expect(computeKpis(deals)).toEqual({
      wonRevenue: 6000,
      openPipeline: 4000,
      winRate: 2 / 3,
      averageTicket: 3000,
      openDeals: 2,
    });
  });

  it('returns zeros when there are no closed deals', () => {
    expect(computeKpis([])).toEqual({ wonRevenue: 0, openPipeline: 0, winRate: 0, averageTicket: 0, openDeals: 0 });
  });

  it('groups won revenue by month for the last six months', () => {
    const months = revenueByMonth(deals, new Date(2026, 11, 15));
    expect(months.map((m) => m.label)).toEqual(['jul/26', 'ago/26', 'set/26', 'out/26', 'nov/26', 'dez/26']);
    expect(months.find((m) => m.key === '2026-11')?.total).toBe(5000);
    expect(months.find((m) => m.key === '2026-12')?.total).toBe(1000);
  });

  it('counts contacts by source, most common first', () => {
    const contacts = [{ source: 'Site' }, { source: 'Evento' }, { source: 'Site' }] as Contact[];
    expect(contactsBySource(contacts)).toEqual([
      { source: 'Site', count: 2 },
      { source: 'Evento', count: 1 },
    ]);
  });

  describe('moveDeal', () => {
    const board = [
      deal('a', 'prospeccao', 1),
      deal('b', 'prospeccao', 1),
      deal('c', 'proposta', 1),
      deal('d', 'proposta', 1),
    ];
    const idsIn = (list: Deal[], stage: Deal['stage']) => list.filter((d) => d.stage === stage).map((d) => d.id);

    it('moves to another stage at a given index', () => {
      const result = moveDeal(board, 'a', 'proposta', 1);
      expect(idsIn(result, 'proposta')).toEqual(['c', 'a', 'd']);
      expect(idsIn(result, 'prospeccao')).toEqual(['b']);
    });

    it('moves to the top and to the end of a column', () => {
      expect(idsIn(moveDeal(board, 'a', 'proposta', 0), 'proposta')).toEqual(['a', 'c', 'd']);
      expect(idsIn(moveDeal(board, 'a', 'proposta', 99), 'proposta')).toEqual(['c', 'd', 'a']);
    });

    it('moves into an empty column', () => {
      const result = moveDeal(board, 'a', 'ganho', 0);
      expect(result.find((d) => d.id === 'a')?.stage).toBe('ganho');
      expect(result).toHaveLength(4);
    });

    it('reorders inside the same column', () => {
      expect(idsIn(moveDeal(board, 'a', 'prospeccao', 1), 'prospeccao')).toEqual(['b', 'a']);
    });

    it('ignores unknown deals and does not mutate the input', () => {
      const copy = structuredClone(board);
      expect(moveDeal(board, 'zzz', 'ganho', 0)).toBe(board);
      moveDeal(board, 'a', 'ganho', 0);
      expect(board).toEqual(copy);
    });
  });

  it('generates the next id for a prefix', () => {
    expect(nextId('p', [])).toBe('p1');
    expect(nextId('p', [{ id: 'p1' }, { id: 'p7' }, { id: 'e99' }])).toBe('p8');
  });
});
