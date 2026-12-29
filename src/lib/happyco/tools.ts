import { company } from '../../data/happyco/company';
import { stockSnapshot } from '../../data/happyco/stock';
import {
  BALANCE_SHEETS,
  CASH_FLOWS,
  GUIDANCE,
  GUIDANCE_HISTORY,
  INCOME_STATEMENTS,
  OPERATING_METRICS,
  PERIOD_LABELS,
  SEGMENT_RESULTS,
} from '../../data/happyco/financials';
import { events } from '../../data/happyco/events';
import { sourceRefs } from './kb';
import { longDate, membersMillions, pct, usdCents, usdMillions } from './format';
import { searchDisclosures } from './search';

type IncomeStatement = (typeof INCOME_STATEMENTS)[keyof typeof INCOME_STATEMENTS];
type BalanceSheet = (typeof BALANCE_SHEETS)[keyof typeof BALANCE_SHEETS];
type CashFlow = (typeof CASH_FLOWS)[keyof typeof CASH_FLOWS];

const incomeByPeriod: Record<string, IncomeStatement> = INCOME_STATEMENTS;
const balanceByPeriod: Record<string, BalanceSheet> = BALANCE_SHEETS;
const cashflowByPeriod: Record<string, CashFlow> = CASH_FLOWS;
const segmentsByPeriod: Record<string, (typeof SEGMENT_RESULTS)[keyof typeof SEGMENT_RESULTS]> = SEGMENT_RESULTS;
const metricsByPeriod: Record<string, (typeof OPERATING_METRICS)[keyof typeof OPERATING_METRICS]> = OPERATING_METRICS;

export const FINANCIAL_PERIODS = [
  'FY2023',
  'FY2024',
  'FY2025',
  'Q3-2025',
  'Q4-2025',
  'Q1-2026',
  'Q2-2026',
  'Q3-2026',
  '9M-2025',
  '9M-2026',
  '2025-12-31',
  '2026-09-30',
] as const;

export const FINANCIAL_STATEMENTS = ['income', 'balance', 'cashflow', 'segments'] as const;
export type FinancialStatement = (typeof FINANCIAL_STATEMENTS)[number];

export const OPERATING_PERIODS = [
  'FY2023',
  'FY2024',
  'FY2025',
  'Q3-2025',
  'Q4-2025',
  'Q1-2026',
  'Q2-2026',
  'Q3-2026',
] as const;

export const SEARCH_FORMS = ['10-K', '10-Q', '8-K', 'News', 'Proxy'] as const;

const INCOME_SOURCES: Record<string, string[]> = {
  FY2023: ['fy-2025-10k'],
  FY2024: ['fy-2025-10k'],
  FY2025: ['q4-2025-earnings-release', 'fy-2025-10k'],
  'Q3-2025': ['q3-2026-earnings-release'],
  'Q4-2025': ['q4-2025-earnings-release'],
  'Q1-2026': ['q2-2026-earnings-release'],
  'Q2-2026': ['q2-2026-earnings-release'],
  'Q3-2026': ['q3-2026-earnings-release', 'q3-2026-10q'],
  '9M-2025': ['q3-2026-earnings-release'],
  '9M-2026': ['q3-2026-earnings-release', 'q3-2026-10q'],
};

const BALANCE_SOURCES: Record<string, string[]> = {
  '2025-12-31': ['fy-2025-10k'],
  '2026-09-30': ['q3-2026-10q', 'q3-2026-earnings-release'],
};

const CASHFLOW_SOURCES: Record<string, string[]> = {
  FY2025: ['fy-2025-10k', 'q4-2025-earnings-release'],
  '9M-2026': ['q3-2026-10q', 'q3-2026-earnings-release'],
};

const SEGMENT_SOURCES: Record<string, string[]> = {
  FY2025: ['fy-2025-10k'],
  'Q3-2025': ['q3-2026-earnings-release'],
  'Q3-2026': ['q3-2026-earnings-release', 'q3-2026-10q'],
};

const METRIC_SOURCES: Record<string, string[]> = {
  FY2023: ['fy-2025-10k'],
  FY2024: ['fy-2025-10k'],
  FY2025: ['q4-2025-earnings-release', 'fy-2025-10k'],
  'Q3-2025': ['q3-2026-earnings-release'],
  'Q4-2025': ['q4-2025-earnings-release'],
  'Q1-2026': ['q2-2026-earnings-release'],
  'Q2-2026': ['q2-2026-earnings-release'],
  'Q3-2026': ['q3-2026-earnings-release', 'q3-2026-10q'],
};

function availablePeriodsByStatement() {
  return {
    income: Object.keys(incomeByPeriod),
    balance: Object.keys(balanceByPeriod),
    cashflow: Object.keys(cashflowByPeriod),
    segments: Object.keys(segmentsByPeriod),
  };
}

function statementsForPeriod(period: string): FinancialStatement[] {
  const available: FinancialStatement[] = [];
  if (period in incomeByPeriod) available.push('income');
  if (period in balanceByPeriod) available.push('balance');
  if (period in cashflowByPeriod) available.push('cashflow');
  if (period in segmentsByPeriod) available.push('segments');
  return available;
}

function incomeStatementPayload(period: string) {
  const s = incomeByPeriod[period];
  return {
    period,
    periodLabel: PERIOD_LABELS[period] ?? s.label,
    currency: 'USD',
    lineItemUnits: 'Dollar amounts in millions except per-share data.',
    lineItems: [
      { label: 'Net sales', value: s.netSales, formatted: usdMillions(s.netSales) },
      { label: 'Cost of sales', value: s.costOfSales, formatted: usdMillions(s.costOfSales) },
      { label: 'Gross profit', value: s.grossProfit, formatted: usdMillions(s.grossProfit) },
      { label: 'Operating expenses', value: s.operatingExpenses, formatted: usdMillions(s.operatingExpenses) },
      { label: 'Operating income', value: s.operatingIncome, formatted: usdMillions(s.operatingIncome) },
      {
        label: 'Interest and other income, net',
        value: s.interestIncomeNet,
        formatted: usdMillions(s.interestIncomeNet),
      },
      { label: 'Income before income taxes', value: s.pretaxIncome, formatted: usdMillions(s.pretaxIncome) },
      { label: 'Income tax expense', value: s.incomeTax, formatted: usdMillions(s.incomeTax) },
      { label: 'Net income', value: s.netIncome, formatted: usdMillions(s.netIncome) },
      { label: 'Diluted earnings per share', value: s.dilutedEPS, formatted: usdCents(s.dilutedEPS) },
      {
        label: 'Diluted weighted-average shares',
        value: s.dilutedShares,
        formatted: `${s.dilutedShares.toFixed(1)} million`,
      },
    ],
    grossMargin: pct((s.grossProfit / s.netSales) * 100, 1),
    effectiveTaxRate: pct((s.incomeTax / s.pretaxIncome) * 100, 1),
  };
}

function balanceSheetPayload(period: string) {
  const b = balanceByPeriod[period];
  return {
    period,
    periodLabel: PERIOD_LABELS[period] ?? b.label,
    currency: 'USD',
    lineItemUnits: 'Dollar amounts in millions.',
    lineItems: [
      { label: 'Cash and cash equivalents', value: b.cashAndEquivalents, formatted: usdMillions(b.cashAndEquivalents) },
      { label: 'Short-term investments', value: b.shortTermInvestments, formatted: usdMillions(b.shortTermInvestments) },
      { label: 'Accounts receivable, net', value: b.accountsReceivable, formatted: usdMillions(b.accountsReceivable) },
      { label: 'Inventories', value: b.inventories, formatted: usdMillions(b.inventories) },
      {
        label: 'Prepaid expenses and other current assets',
        value: b.prepaidAndOtherCurrent,
        formatted: usdMillions(b.prepaidAndOtherCurrent),
      },
      { label: 'Total current assets', value: b.totalCurrentAssets, formatted: usdMillions(b.totalCurrentAssets) },
      { label: 'Total assets', value: b.totalAssets, formatted: usdMillions(b.totalAssets) },
      { label: 'Long-term debt', value: b.longTermDebt, formatted: usdMillions(b.longTermDebt) },
      { label: 'Total liabilities', value: b.totalLiabilities, formatted: usdMillions(b.totalLiabilities) },
      {
        label: "Total stockholders' equity",
        value: b.totalStockholdersEquity,
        formatted: usdMillions(b.totalStockholdersEquity),
      },
    ],
  };
}

function cashFlowPayload(period: string) {
  const c = cashflowByPeriod[period];
  return {
    period,
    periodLabel: PERIOD_LABELS[period] ?? c.label,
    currency: 'USD',
    lineItemUnits: 'Dollar amounts in millions. Free cash flow equals operating cash flow less capital expenditures.',
    lineItems: [
      { label: 'Operating cash flow', value: c.operatingCashFlow, formatted: usdMillions(c.operatingCashFlow) },
      { label: 'Capital expenditures', value: c.capitalExpenditures, formatted: usdMillions(c.capitalExpenditures) },
      { label: 'Free cash flow', value: c.freeCashFlow, formatted: usdMillions(c.freeCashFlow) },
      { label: 'Share repurchases', value: c.shareRepurchases, formatted: usdMillions(c.shareRepurchases) },
      { label: 'Dividends paid', value: c.dividendsPaid, formatted: usdMillions(c.dividendsPaid) },
    ],
  };
}

function segmentPayload(period: string) {
  const result = segmentsByPeriod[period];
  const total = metricsByPeriod[period].netSales;
  return {
    period,
    periodLabel: PERIOD_LABELS[period] ?? result.label,
    currency: 'USD',
    netSales: usdMillions(total),
    segments: result.segments.map((segment) => ({
      name: segment.name,
      netSalesUsdMillions: segment.netSales,
      netSales: usdMillions(segment.netSales),
      priorYearNetSales: segment.priorYearNetSales !== null ? usdMillions(segment.priorYearNetSales) : null,
      growthYoy: segment.growthPct !== null ? pct(segment.growthPct, 1) : null,
      shareOfNetSales: pct((segment.netSales / total) * 100, 1),
    })),
  };
}

export function getCompanyOverview(origin: string) {
  const currentLeadership = company.leadership
    .filter((person) => !person.role.startsWith('Former'))
    .map((person) => ({ name: person.name, role: person.role }));

  return {
    company: {
      name: company.name,
      legalName: company.legalName,
      ticker: company.ticker,
      exchange: company.exchange,
      founded: company.founded,
      ipoYear: company.ipoYear,
      headquarters: company.headquarters,
      country: company.country,
      fiscalYearEnd: company.fiscalYearEnd,
      employees: company.employees,
      website: company.website,
      description: company.description,
      brands: [...company.brands],
      segments: company.segments.map((segment) => ({ name: segment.name, description: segment.description })),
      manufacturingLocations: [...company.manufacturing],
      retailDoors: company.retailDoors,
      leadership: currentLeadership,
      leadershipNotes: [
        'Daniel Okafor became Chief Financial Officer effective October 1, 2026, succeeding Elena Ruiz, who retired effective September 30, 2026.',
      ],
      board: { ...company.board },
      dividendPolicy: company.dividendPolicy,
      shareRepurchase: {
        authorizedUsdMillions: company.buyback.authorization,
        remainingUsdMillions: company.buyback.remaining,
        asOf: company.buyback.asOf,
        note: company.buyback.note,
      },
      sharesOutstanding: { ...company.sharesOutstanding },
      investorRelationsContact: { ...company.irContact },
    },
    sources: sourceRefs(origin, [
      'fy-2025-10k',
      'q3-2026-earnings-release',
      '2026-proxy-summary',
      '8-k-cfo-transition',
    ]),
  };
}

const usd2 = (value: number) => `$${value.toFixed(2)}`;
const signedUsd = (value: number) => `${value >= 0 ? '+' : '-'}$${Math.abs(value).toFixed(2)}`;
const signedPct = (value: number) => `${value >= 0 ? '+' : '-'}${Math.abs(value).toFixed(2)}%`;

export function getStockSnapshot() {
  const s = stockSnapshot;
  return {
    company: company.name,
    ticker: company.ticker,
    exchange: company.exchange,
    currency: s.currency,
    asOf: s.asOf,
    price: usd2(s.price),
    change: signedUsd(s.change),
    changePct: signedPct(s.changePct),
    previousClose: usd2(s.previousClose),
    week52Range: { low: usd2(s.week52Low), high: usd2(s.week52High) },
    marketCap: `$${s.marketCap.toLocaleString('en-US')} million`,
    averageDailyVolume: `${s.avgDailyVolume.toFixed(1)} million shares`,
    ytdReturn: signedPct(s.ytdReturnPct),
    oneYearReturn: signedPct(s.oneYearReturnPct),
    sharesOutstanding: { value: `${s.sharesOutstanding.toFixed(1)} million shares`, asOf: s.sharesOutstandingAsOf },
    note: s.note,
  };
}

export function getFinancials(
  origin: string,
  args: { period: string; statement?: FinancialStatement },
) {
  const { period, statement } = args;
  const available = statementsForPeriod(period);
  if (available.length === 0) {
    return {
      error: `No financial data is available for period "${period}".`,
      availablePeriods: availablePeriodsByStatement(),
    };
  }
  const requested = statement ? [statement] : available;
  const missing = requested.filter((item) => !available.includes(item));
  if (missing.length > 0) {
    return {
      error: `No ${missing.join(' or ')} data is available for period ${period}.`,
      availableStatementsForPeriod: available,
      availablePeriods: availablePeriodsByStatement(),
    };
  }

  const statements: Partial<Record<FinancialStatement, unknown>> = {};
  const sourceIds: string[] = [];
  for (const item of requested) {
    if (item === 'income') {
      statements.income = incomeStatementPayload(period);
      sourceIds.push(...(INCOME_SOURCES[period] ?? []));
    } else if (item === 'balance') {
      statements.balance = balanceSheetPayload(period);
      sourceIds.push(...(BALANCE_SOURCES[period] ?? []));
    } else if (item === 'cashflow') {
      statements.cashflow = cashFlowPayload(period);
      sourceIds.push(...(CASHFLOW_SOURCES[period] ?? []));
    } else if (item === 'segments') {
      statements.segments = segmentPayload(period);
      sourceIds.push(...(SEGMENT_SOURCES[period] ?? []));
    }
  }

  return {
    period,
    periodLabel: PERIOD_LABELS[period],
    statements,
    sources: sourceRefs(origin, [...new Set(sourceIds)]),
  };
}

function metricPayload(period: string) {
  const m = metricsByPeriod[period];
  return {
    period,
    periodLabel: PERIOD_LABELS[period] ?? m.label,
    netSales: usdMillions(m.netSales),
    netSalesGrowthYoy: m.growthPct !== null ? pct(m.growthPct, 1) : null,
    grossMargin: pct(m.grossMarginPct, 1),
    adjustedEBITDA: usdMillions(m.adjEBITDA),
    adjustedEBITDAmargin: pct(m.adjEBITDAmarginPct, 1),
    adjustedDilutedEPS: m.adjDilutedEPS !== null ? usdCents(m.adjDilutedEPS) : null,
    directToConsumerShare: pct(m.dtcSharePct),
    activeMembers: m.activeMembers !== null ? membersMillions(m.activeMembers) : null,
    retailDoors: m.retailDoors,
  };
}

export function getOperatingMetrics(origin: string, args: { period?: string } = {}) {
  const requested = args.period ? args.period : undefined;
  if (requested !== undefined && !(requested in metricsByPeriod)) {
    return {
      error: `No operating metrics are available for period "${requested}".`,
      availablePeriods: Object.keys(metricsByPeriod),
    };
  }
  const keys = requested !== undefined ? [requested] : Object.keys(metricsByPeriod);
  const sourceIds = [...new Set(keys.flatMap((key) => METRIC_SOURCES[key] ?? []))];
  return {
    periods: keys.map(metricPayload),
    notes: [
      'Adjusted EBITDA, adjusted EBITDA margin and adjusted diluted EPS are non-GAAP measures.',
      'Active members are customers who purchased directly from Happy Co in the preceding twelve months.',
    ],
    sources: sourceRefs(origin, sourceIds),
  };
}

export function getGuidance(origin: string) {
  return {
    fiscalYear: GUIDANCE.fiscalYear,
    asOf: GUIDANCE.asOf,
    status: GUIDANCE.status,
    summary: GUIDANCE.summary,
    outlook: GUIDANCE.metrics.map((metric) => ({
      metric: metric.metric,
      range: metric.range,
      priorRange: metric.priorRange,
    })),
    assumptions: [...GUIDANCE.assumptions],
    history: GUIDANCE_HISTORY.map((entry) => ({
      date: entry.date,
      label: entry.label,
      netSales: entry.netSales,
      adjustedEBITDA: entry.adjustedEBITDA,
      adjustedDilutedEPS: entry.adjustedDilutedEPS,
    })),
    notes: [
      'The outlook is forward-looking and speaks only as of the date it was given.',
      'Happy Co does not provide a reconciliation of forward-looking adjusted measures.',
    ],
    sources: sourceRefs(origin, ['q3-2026-earnings-release', 'q2-2026-earnings-release', 'q4-2025-earnings-release']),
  };
}

export function listEvents(args: { upcomingOnly?: boolean } = {}) {
  const upcomingOnly = args.upcomingOnly === true;
  const filtered = events.filter((event) => !upcomingOnly || event.status === 'upcoming');
  return {
    upcomingOnly,
    count: filtered.length,
    events: filtered.map((event) => ({
      date: event.date,
      dateLabel: longDate(event.date),
      title: event.title,
      type: event.type,
      status: event.status,
      time: event.time ?? null,
      detail: event.detail,
    })),
    note: 'Dates and times are as published on the Happy Co Investor Relations website.',
  };
}

export function getDisclosureSearch(
  origin: string,
  args: { query: string; forms?: string[]; limit?: number },
) {
  return searchDisclosures(args.query, { origin, forms: args.forms, limit: args.limit });
}
