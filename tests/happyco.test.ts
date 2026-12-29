import { describe, expect, it } from 'vitest';
import { documents, getDocument, kb, normalizeOrigin, sourceRef, sourceRefs } from '../src/lib/happyco/kb';
import { longDate, membersMillions, pct, round1, round2, usdCents, usdMillions } from '../src/lib/happyco/format';
import { normalizeBadge, searchDisclosures } from '../src/lib/happyco/search';
import {
  getCompanyOverview,
  getDisclosureSearch,
  getFinancials,
  getGuidance,
  getOperatingMetrics,
  getStockSnapshot,
  listEvents,
} from '../src/lib/happyco/tools';
import {
  CHAT_GUARDS,
  HAPPYCO_SUGGESTIONS,
  LANDING_SUGGESTIONS,
  MCP_INSTRUCTIONS,
  SYSTEM_PROMPT,
  TOOL_LABELS,
  TOOL_NAMES,
} from '../src/lib/happyco/prompt';

const ORIGIN = 'https://ir.example.test';

describe('knowledge base', () => {
  it('contains the eight authored disclosures and their passages', () => {
    expect(kb.documents).toHaveLength(8);
    expect(kb.passages).toHaveLength(52);
    expect(new Set(documents.map((doc) => doc.sourceId)).size).toBe(8);
  });

  it('stores every filing as an ISO calendar date and keeps documents newest first', () => {
    for (const doc of documents) {
      expect(doc.filedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(`${doc.filedOn}T00:00:00Z`))).toBe(false);
    }
    const dates = documents.map((doc) => doc.filedOn);
    expect([...dates].sort().reverse()).toEqual(dates);
  });

  it('exposes source refs with absolute URLs', () => {
    const ref = sourceRef(`${ORIGIN}/`, 'q3-2026-earnings-release');
    expect(ref.url).toBe(`${ORIGIN}/happyco/disclosures/q3-2026-earnings-release`);
    expect(ref.badge).toBe('8-K');
    expect(ref.filedOn).toBe('2026-10-28');
    expect(normalizeOrigin(`${ORIGIN}///`)).toBe(ORIGIN);
    expect(sourceRefs(ORIGIN, ['fy-2025-10k', '2026-proxy-summary']).map((item) => item.badge)).toEqual([
      '10-K',
      'Proxy',
    ]);
    expect(() => getDocument('missing')).toThrow(/Unknown Happy Co disclosure/);
  });
});

describe('formatting helpers', () => {
  it('formats money, percentages, members and dates', () => {
    expect(usdMillions(256.3)).toBe('$256.3 million');
    expect(usdCents(0.22)).toBe('$0.22');
    expect(pct(31)).toBe('31%');
    expect(pct(56.8, 1)).toBe('56.8%');
    expect(membersMillions(2.4)).toBe('2.40 million');
    expect(longDate('2026-10-28')).toBe('October 28, 2026');
    expect(round1(12.34)).toBe(12.3);
    expect(round2(12.345)).toBe(12.35);
  });
});

describe('IR tools', () => {
  it('reconciles Q3 2026 income statement figures', () => {
    const payload = getFinancials(ORIGIN, { period: 'Q3-2026' });
    expect('error' in payload).toBe(false);
    if ('error' in payload) return;
    expect(payload.sources.map((source) => source.sourceId)).toEqual([
      'q3-2026-earnings-release',
      'q3-2026-10q',
    ]);
    const income = payload.statements.income as {
      lineItems: Array<{ label: string; value: number; formatted: string }>;
      grossMargin: string;
      effectiveTaxRate: string;
    };
    const byLabel = Object.fromEntries(income.lineItems.map((item) => [item.label, item]));
    expect(byLabel['Net sales'].formatted).toBe('$256.3 million');
    expect(byLabel['Gross profit'].formatted).toBe('$145.6 million');
    expect(byLabel['Operating income'].formatted).toBe('$29.3 million');
    expect(byLabel['Net income'].formatted).toBe('$18.4 million');
    expect(byLabel['Diluted earnings per share'].formatted).toBe('$0.16');
    expect(income.grossMargin).toBe('56.8%');
    expect(income.effectiveTaxRate).toBe('40.1%');
    expect(payload.statements.segments).toBeTruthy();
  });

  it('computes segment shares and nine-month free cash flow', () => {
    const segments = getFinancials(ORIGIN, { period: 'Q3-2026', statement: 'segments' });
    const seg = (segments as { statements: { segments: { segments: Array<{ name: string; shareOfNetSales: string }> } } })
      .statements.segments.segments;
    expect(seg.map((item) => item.name)).toEqual(['Beverages', 'Snacks', 'International']);
    expect(seg.map((item) => item.shareOfNetSales)).toEqual(['55.7%', '31.8%', '12.5%']);

    const cash = getFinancials(ORIGIN, { period: '9M-2026', statement: 'cashflow' });
    const lines = (cash as { statements: { cashflow: { lineItems: Array<{ label: string; value: number }> } } })
      .statements.cashflow.lineItems;
    const freeCashFlow = lines.find((line) => line.label === 'Free cash flow');
    expect(freeCashFlow?.value).toBe(64.3);
    expect(lines.find((line) => line.label === 'Operating cash flow')?.value).toBe(92.4);
    expect(lines.find((line) => line.label === 'Capital expenditures')?.value).toBe(28.1);
  });

  it('explains unavailable statements and periods instead of failing', () => {
    const missingStatement = getFinancials(ORIGIN, { period: 'Q3-2026', statement: 'balance' });
    expect('error' in missingStatement).toBe(true);
    if ('error' in missingStatement) {
      expect(missingStatement.error).toContain('No balance data');
      expect(missingStatement.availablePeriods?.balance).toEqual(['2025-12-31', '2026-09-30']);
    }
    const missingPeriod = getFinancials(ORIGIN, { period: 'Q1-2026', statement: 'cashflow' });
    expect('error' in missingPeriod).toBe(true);
    if ('error' in missingPeriod) {
      expect(missingPeriod.availableStatementsForPeriod).toEqual(['income']);
    }
    const noMetrics = getOperatingMetrics(ORIGIN, { period: 'FY2019' });
    expect('error' in noMetrics).toBe(true);
  });

  it('reports adjusted non-GAAP metrics for Q3 2026', () => {
    const metrics = getOperatingMetrics(ORIGIN, { period: 'Q3-2026' });
    expect('error' in metrics).toBe(false);
    if ('error' in metrics) return;
    expect(metrics.periods).toHaveLength(1);
    const [quarter] = metrics.periods;
    expect(quarter.netSales).toBe('$256.3 million');
    expect(quarter.netSalesGrowthYoy).toBe('16.8%');
    expect(quarter.grossMargin).toBe('56.8%');
    expect(quarter.adjustedEBITDA).toBe('$41.0 million');
    expect(quarter.adjustedDilutedEPS).toBe('$0.22');
    expect(quarter.directToConsumerShare).toBe('31%');
    expect(quarter.activeMembers).toBe('2.40 million');
    expect(quarter.retailDoors).toBe(42000);
    expect(metrics.notes.join(' ')).toContain('non-GAAP');
  });

  it('returns the narrowed fiscal 2026 outlook with its history and sources', () => {
    const guidance = getGuidance(ORIGIN);
    expect(guidance.status).toBe('Narrowed and raised the low end');
    const sales = guidance.outlook.find((item) => item.metric === 'Net sales');
    expect(sales?.range).toBe('$940 million to $948 million');
    expect(sales?.priorRange).toBe('$936 million to $946 million');
    expect(guidance.outlook.find((item) => item.metric === 'Adjusted diluted EPS')?.range).toBe('$0.78 to $0.82');
    expect(guidance.history).toHaveLength(3);
    expect(guidance.sources.map((source) => source.sourceId)).toEqual([
      'q3-2026-earnings-release',
      'q2-2026-earnings-release',
      'q4-2025-earnings-release',
    ]);
  });

  it('lists the current leadership without the former CFO', () => {
    const overview = getCompanyOverview(ORIGIN);
    expect(overview.company.ticker).toBe('HAPY');
    expect(overview.company.leadership.map((person) => person.name)).toEqual([
      'Maya Chen',
      'Daniel Okafor',
      'Samira Patel',
      'Jonas Lindqvist',
    ]);
    expect(overview.company.leadership.some((person) => person.role.startsWith('Former'))).toBe(false);
    expect(overview.sources.every((source) => source.url.startsWith(`${ORIGIN}/happyco/disclosures/`))).toBe(true);
    expect(overview.company.shareRepurchase.remainingUsdMillions).toBeGreaterThan(0);
  });

  it('returns the illustrative stock snapshot in display form', () => {
    const stock = getStockSnapshot();
    expect(stock.price).toBe('$24.50');
    expect(stock.change).toBe('+$0.30');
    expect(stock.changePct).toBe('+1.24%');
    expect(stock.marketCap).toBe('$2,842 million');
    expect(stock.ytdReturn).toBe('+9.60%');
    expect(stock.week52Range).toEqual({ low: '$18.20', high: '$27.85' });
  });

  it('lists upcoming and past events with readable dates', () => {
    const all = listEvents();
    const upcoming = listEvents({ upcomingOnly: true });
    expect(all.count).toBe(5);
    expect(upcoming.count).toBe(3);
    expect(upcoming.events.every((event) => event.status === 'upcoming')).toBe(true);
    expect(upcoming.events[0].dateLabel).toBe('February 24, 2027');
    expect(all.events.length).toBeGreaterThan(upcoming.events.length);
  });
});

describe('disclosure search', () => {
  it('returns scored passages with absolute document and anchor URLs', () => {
    const response = getDisclosureSearch(ORIGIN, { query: 'CFO transition', limit: 5 });
    expect(response.count).toBeGreaterThan(0);
    expect(response.results[0].sourceId).toBe('8-k-cfo-transition');
    for (const hit of response.results) {
      expect(hit.url).toBe(`${ORIGIN}/happyco/disclosures/${hit.sourceId}`);
      if (hit.anchorUrl) expect(hit.anchorUrl.startsWith(`${hit.url}#`)).toBe(true);
      expect(hit.snippet.length).toBeGreaterThan(20);
      expect(hit.score).toBeGreaterThan(0);
    }
  });

  it('finds financial topics across forms', () => {
    const cash = searchDisclosures('free cash flow', { origin: ORIGIN, limit: 8 });
    expect(cash.results.map((hit) => hit.sourceId)).toEqual(
      expect.arrayContaining(['q3-2026-10q', 'fy-2025-10k']),
    );
    const sunny = searchDisclosures('Sunny Oat launch', { origin: ORIGIN });
    expect(sunny.results[0].sourceId).toBe('news-sunny-oat-launch');
    expect(sunny.results[0].badge).toBe('News');
  });

  it('filters by form and recognizes badge aliases', () => {
    expect(normalizeBadge('10-q')).toBe('10-Q');
    expect(normalizeBadge('press release')).toBe('News');
    expect(normalizeBadge('S-1')).toBeNull();
    const only8k = searchDisclosures('net sales', { origin: ORIGIN, forms: ['8-K'], limit: 8 });
    expect(only8k.count).toBeGreaterThan(0);
    expect(only8k.results.every((hit) => hit.badge === '8-K')).toBe(true);
  });

  it('returns an explanatory note when no keywords remain', () => {
    const response = searchDisclosures('the of and', { origin: ORIGIN });
    expect(response.count).toBe(0);
    expect(response.results).toEqual([]);
    expect(response.note).toMatch(/no searchable keywords/i);
    const unrelated = searchDisclosures('lorem ipsum xyzzy', { origin: ORIGIN });
    expect(unrelated.count).toBe(0);
    expect(unrelated.note).toBeTruthy();
  });

  it('clamps the result limit between one and eight', () => {
    const one = searchDisclosures('dividend', { origin: ORIGIN, limit: 0 });
    expect(one.results).toHaveLength(1);
    const many = searchDisclosures('net sales', { origin: ORIGIN, limit: 100 });
    expect(many.results.length).toBeLessThanOrEqual(8);
  });
});

describe('chat prompt and guards', () => {
  it('keeps labels, suggestions and tools aligned', () => {
    expect(Object.keys(TOOL_LABELS)).toEqual([...TOOL_NAMES]);
    expect(LANDING_SUGGESTIONS.length).toBeGreaterThanOrEqual(3);
    expect(HAPPYCO_SUGGESTIONS.length).toBeGreaterThanOrEqual(3);
    expect(new Set(TOOL_NAMES)).toEqual(new Set(CHAT_GUARDS.visibleTools));
  });

  it('embeds the no-advice, citation and fictional-demo rules', () => {
    expect(SYSTEM_PROMPT).toContain('fictional');
    expect(SYSTEM_PROMPT).toContain('investment, legal or tax advice');
    expect(SYSTEM_PROMPT).toContain('ir@happyco.example');
    expect(MCP_INSTRUCTIONS).toContain('Never invent figures');
    expect(CHAT_GUARDS.scope).toContain('Happy Co');
    expect(CHAT_GUARDS.allowedEmails).toEqual(['ir@happyco.example']);
    expect(CHAT_GUARDS.denyPatterns).toContain('happyco-kb');
  });
});
