export type IncomeStatement = {
  label: string;
  periodEnd: string;
  netSales: number;
  costOfSales: number;
  grossProfit: number;
  operatingExpenses: number;
  operatingIncome: number;
  interestIncomeNet: number;
  pretaxIncome: number;
  incomeTax: number;
  netIncome: number;
  dilutedEPS: number;
  dilutedShares: number;
};

export type BalanceSheet = {
  label: string;
  asOf: string;
  cashAndEquivalents: number;
  shortTermInvestments: number;
  accountsReceivable: number;
  inventories: number;
  prepaidAndOtherCurrent: number;
  totalCurrentAssets: number;
  totalAssets: number;
  longTermDebt: number;
  totalLiabilities: number;
  totalStockholdersEquity: number;
};

export type CashFlow = {
  label: string;
  periodEnd: string;
  operatingCashFlow: number;
  capitalExpenditures: number;
  freeCashFlow: number;
  shareRepurchases: number;
  dividendsPaid: number;
};

export type OperatingMetrics = {
  label: string;
  netSales: number;
  growthPct: number | null;
  grossMarginPct: number;
  adjEBITDA: number;
  adjEBITDAmarginPct: number;
  adjDilutedEPS: number | null;
  dtcSharePct: number;
  activeMembers: number | null;
  activeMembersUnit: string;
  retailDoors: number | null;
};

export const INCOME_STATEMENTS = {
  'FY2023': {
    label: 'Fiscal year 2023',
    periodEnd: '2023-12-31',
    netSales: 612.4,
    costOfSales: 282.9,
    grossProfit: 329.5,
    operatingExpenses: 268.3,
    operatingIncome: 61.2,
    interestIncomeNet: 1.3,
    pretaxIncome: 62.5,
    incomeTax: 18.7,
    netIncome: 43.8,
    dilutedEPS: 0.37,
    dilutedShares: 118.2,
  },
  FY2024: {
    label: 'Fiscal year 2024',
    periodEnd: '2024-12-31',
    netSales: 704.8,
    costOfSales: 316.4,
    grossProfit: 388.4,
    operatingExpenses: 308.8,
    operatingIncome: 79.6,
    interestIncomeNet: 1.8,
    pretaxIncome: 81.4,
    incomeTax: 23.2,
    netIncome: 58.2,
    dilutedEPS: 0.49,
    dilutedShares: 118.4,
  },
  FY2025: {
    label: 'Fiscal year 2025',
    periodEnd: '2025-12-31',
    netSales: 812.6,
    costOfSales: 360.2,
    grossProfit: 452.4,
    operatingExpenses: 356.1,
    operatingIncome: 96.3,
    interestIncomeNet: 2.7,
    pretaxIncome: 99.0,
    incomeTax: 27.5,
    netIncome: 71.5,
    dilutedEPS: 0.6,
    dilutedShares: 118.8,
  },
  'Q3-2025': {
    label: 'Third quarter 2025',
    periodEnd: '2025-09-30',
    netSales: 219.4,
    costOfSales: 97.0,
    grossProfit: 122.4,
    operatingExpenses: 101.9,
    operatingIncome: 20.5,
    interestIncomeNet: 0.7,
    pretaxIncome: 21.2,
    incomeTax: 7.0,
    netIncome: 14.2,
    dilutedEPS: 0.12,
    dilutedShares: 118.0,
  },
  'Q3-2026': {
    label: 'Third quarter 2026',
    periodEnd: '2026-09-30',
    netSales: 256.3,
    costOfSales: 110.7,
    grossProfit: 145.6,
    operatingExpenses: 116.3,
    operatingIncome: 29.3,
    interestIncomeNet: 1.4,
    pretaxIncome: 30.7,
    incomeTax: 12.3,
    netIncome: 18.4,
    dilutedEPS: 0.16,
    dilutedShares: 116.4,
  },
  'Q4-2025': {
    label: 'Fourth quarter 2025',
    periodEnd: '2025-12-31',
    netSales: 192.8,
    costOfSales: 85.8,
    grossProfit: 107.0,
    operatingExpenses: 82.2,
    operatingIncome: 24.8,
    interestIncomeNet: 0.9,
    pretaxIncome: 25.7,
    incomeTax: 6.2,
    netIncome: 19.5,
    dilutedEPS: 0.16,
    dilutedShares: 118.9,
  },
  'Q1-2026': {
    label: 'First quarter 2026',
    periodEnd: '2026-03-31',
    netSales: 219.4,
    costOfSales: 96.7,
    grossProfit: 122.7,
    operatingExpenses: 98.1,
    operatingIncome: 24.6,
    interestIncomeNet: 1.3,
    pretaxIncome: 25.9,
    incomeTax: 11.7,
    netIncome: 14.2,
    dilutedEPS: 0.12,
    dilutedShares: 118.5,
  },
  'Q2-2026': {
    label: 'Second quarter 2026',
    periodEnd: '2026-06-30',
    netSales: 241.2,
    costOfSales: 105.2,
    grossProfit: 136.0,
    operatingExpenses: 102.6,
    operatingIncome: 33.4,
    interestIncomeNet: 1.3,
    pretaxIncome: 34.7,
    incomeTax: 14.4,
    netIncome: 20.3,
    dilutedEPS: 0.17,
    dilutedShares: 118.9,
  },
  '9M-2025': {
    label: 'Nine months ended September 30, 2025',
    periodEnd: '2025-09-30',
    netSales: 619.8,
    costOfSales: 274.4,
    grossProfit: 345.4,
    operatingExpenses: 273.9,
    operatingIncome: 71.5,
    interestIncomeNet: 1.8,
    pretaxIncome: 70.1,
    incomeTax: 18.1,
    netIncome: 52.0,
    dilutedEPS: 0.44,
    dilutedShares: 118.1,
  },
  '9M-2026': {
    label: 'Nine months ended September 30, 2026',
    periodEnd: '2026-09-30',
    netSales: 716.9,
    costOfSales: 312.6,
    grossProfit: 404.3,
    operatingExpenses: 317.0,
    operatingIncome: 87.3,
    interestIncomeNet: 4.0,
    pretaxIncome: 91.3,
    incomeTax: 38.4,
    netIncome: 52.9,
    dilutedEPS: 0.44,
    dilutedShares: 118.9,
  },
} satisfies Record<string, IncomeStatement>;

export const BALANCE_SHEETS = {
  '2025-12-31': {
    label: 'As of December 31, 2025',
    asOf: '2025-12-31',
    cashAndEquivalents: 202.1,
    shortTermInvestments: 55.0,
    accountsReceivable: 58.4,
    inventories: 101.3,
    prepaidAndOtherCurrent: 14.2,
    totalCurrentAssets: 431.0,
    totalAssets: 1042.7,
    longTermDebt: 150.0,
    totalLiabilities: 432.5,
    totalStockholdersEquity: 610.2,
  },
  '2026-09-30': {
    label: 'As of September 30, 2026',
    asOf: '2026-09-30',
    cashAndEquivalents: 214.6,
    shortTermInvestments: 60.0,
    accountsReceivable: 66.2,
    inventories: 112.4,
    prepaidAndOtherCurrent: 16.8,
    totalCurrentAssets: 470.0,
    totalAssets: 1120.5,
    longTermDebt: 150.0,
    totalLiabilities: 480.3,
    totalStockholdersEquity: 640.2,
  },
} satisfies Record<string, BalanceSheet>;

export const CASH_FLOWS = {
  FY2025: {
    label: 'Fiscal year 2025',
    periodEnd: '2025-12-31',
    operatingCashFlow: 118.2,
    capitalExpenditures: 34.6,
    freeCashFlow: 83.6,
    shareRepurchases: 0,
    dividendsPaid: 0,
  },
  '9M-2026': {
    label: 'Nine months ended September 30, 2026',
    periodEnd: '2026-09-30',
    operatingCashFlow: 92.4,
    capitalExpenditures: 28.1,
    freeCashFlow: 64.3,
    shareRepurchases: 13.7,
    dividendsPaid: 0,
  },
} satisfies Record<string, CashFlow>;

export const OPERATING_METRICS = {
  FY2023: {
    label: 'Fiscal year 2023',
    netSales: 612.4,
    growthPct: null,
    grossMarginPct: 53.8,
    adjEBITDA: 84.1,
    adjEBITDAmarginPct: 13.7,
    adjDilutedEPS: 0.44,
    dtcSharePct: 26,
    activeMembers: 1.4,
    activeMembersUnit: 'millions',
    retailDoors: 28000,
  },
  FY2024: {
    label: 'Fiscal year 2024',
    netSales: 704.8,
    growthPct: 15.1,
    grossMarginPct: 55.1,
    adjEBITDA: 102.5,
    adjEBITDAmarginPct: 14.5,
    adjDilutedEPS: 0.56,
    dtcSharePct: 29,
    activeMembers: 1.66,
    activeMembersUnit: 'millions',
    retailDoors: 34000,
  },
  FY2025: {
    label: 'Fiscal year 2025',
    netSales: 812.6,
    growthPct: 15.3,
    grossMarginPct: 55.7,
    adjEBITDA: 122.8,
    adjEBITDAmarginPct: 15.1,
    adjDilutedEPS: 0.68,
    dtcSharePct: 30,
    activeMembers: 1.95,
    activeMembersUnit: 'millions',
    retailDoors: 39000,
  },
  'Q4-2025': {
    label: 'Fourth quarter 2025',
    netSales: 192.8,
    growthPct: 13.9,
    grossMarginPct: 55.5,
    adjEBITDA: 28.4,
    adjEBITDAmarginPct: 14.7,
    adjDilutedEPS: 0.19,
    dtcSharePct: 30,
    activeMembers: 1.95,
    activeMembersUnit: 'millions',
    retailDoors: 39000,
  },
  'Q3-2025': {
    label: 'Third quarter 2025',
    netSales: 219.4,
    growthPct: 14.9,
    grossMarginPct: 55.8,
    adjEBITDA: 32.5,
    adjEBITDAmarginPct: 14.8,
    adjDilutedEPS: 0.17,
    dtcSharePct: 29,
    activeMembers: 1.82,
    activeMembersUnit: 'millions',
    retailDoors: 37000,
  },
  'Q1-2026': {
    label: 'First quarter 2026',
    netSales: 219.4,
    growthPct: 14.1,
    grossMarginPct: 56.0,
    adjEBITDA: 33.1,
    adjEBITDAmarginPct: 15.1,
    adjDilutedEPS: 0.19,
    dtcSharePct: 30,
    activeMembers: 2.15,
    activeMembersUnit: 'millions',
    retailDoors: 40000,
  },
  'Q2-2026': {
    label: 'Second quarter 2026',
    netSales: 241.2,
    growthPct: 15.9,
    grossMarginPct: 56.4,
    adjEBITDA: 38.6,
    adjEBITDAmarginPct: 16.0,
    adjDilutedEPS: 0.21,
    dtcSharePct: 30,
    activeMembers: 2.28,
    activeMembersUnit: 'millions',
    retailDoors: 40500,
  },
  'Q3-2026': {
    label: 'Third quarter 2026',
    netSales: 256.3,
    growthPct: 16.8,
    grossMarginPct: 56.8,
    adjEBITDA: 41.0,
    adjEBITDAmarginPct: 16.0,
    adjDilutedEPS: 0.22,
    dtcSharePct: 31,
    activeMembers: 2.4,
    activeMembersUnit: 'millions',
    retailDoors: 42000,
  },
} satisfies Record<string, OperatingMetrics>;

export const SEGMENT_RESULTS = {
  FY2025: {
    label: 'Fiscal year 2025',
    segments: [
      { id: 'beverages', name: 'Beverages', netSales: 452.1, priorYearNetSales: 397.2, growthPct: 13.8 },
      { id: 'snacks', name: 'Snacks', netSales: 258.6, priorYearNetSales: 220.1, growthPct: 17.5 },
      { id: 'international', name: 'International', netSales: 101.9, priorYearNetSales: 87.5, growthPct: 16.5 },
    ],
  },
  'Q3-2025': {
    label: 'Third quarter 2025',
    segments: [
      { id: 'beverages', name: 'Beverages', netSales: 124.0, priorYearNetSales: null, growthPct: null },
      { id: 'snacks', name: 'Snacks', netSales: 69.1, priorYearNetSales: null, growthPct: null },
      { id: 'international', name: 'International', netSales: 26.3, priorYearNetSales: null, growthPct: null },
    ],
  },
  'Q3-2026': {
    label: 'Third quarter 2026',
    segments: [
      { id: 'beverages', name: 'Beverages', netSales: 142.8, priorYearNetSales: 124.0, growthPct: 15.2 },
      { id: 'snacks', name: 'Snacks', netSales: 81.5, priorYearNetSales: 69.1, growthPct: 17.9 },
      { id: 'international', name: 'International', netSales: 32.0, priorYearNetSales: 26.3, growthPct: 21.7 },
    ],
  },
} satisfies Record<string, { label: string; segments: { id: string; name: string; netSales: number; priorYearNetSales: number | null; growthPct: number | null }[] }>;

export const GUIDANCE = {
  asOf: '2026-10-28',
  fiscalYear: 2026,
  sourceId: 'q3-2026-earnings-release',
  status: 'Narrowed and raised the low end',
  summary:
    'Happy Co narrowed and raised the low end of its full-year 2026 outlook on October 28, 2026. Net sales are expected between $940 million and $948 million and adjusted EBITDA between $146 million and $150 million.',
  assumptions: [
    'No material change in consumer demand, input costs or foreign exchange rates.',
    'Gross margin of approximately 56.5% for the full year.',
    'Excludes the impact of any acquisitions, divestitures or new debt financing.',
  ],
  metrics: [
    {
      metric: 'Net sales',
      range: '$940 million to $948 million',
      midpoint: 944,
      priorRange: '$936 million to $946 million',
    },
    {
      metric: 'Gross margin',
      range: 'approximately 56.5%',
      midpoint: null,
      priorRange: 'approximately 56.5%',
    },
    {
      metric: 'Adjusted EBITDA',
      range: '$146 million to $150 million',
      midpoint: 148,
      priorRange: '$145 million to $149 million',
    },
    {
      metric: 'Adjusted diluted EPS',
      range: '$0.78 to $0.82',
      midpoint: 0.8,
      priorRange: '$0.77 to $0.81',
    },
    {
      metric: 'Capital expenditures',
      range: 'approximately $40 million',
      midpoint: 40,
      priorRange: 'approximately $40 million',
    },
  ],
} as const;

export const GUIDANCE_HISTORY = [
  {
    date: '2026-02-18',
    label: 'Initial fiscal year 2026 outlook',
    sourceId: 'q4-2025-earnings-release',
    netSales: '$925 million to $935 million',
    adjustedEBITDA: '$140 million to $145 million',
    adjustedDilutedEPS: '$0.74 to $0.78',
  },
  {
    date: '2026-07-29',
    label: 'Raised fiscal year 2026 outlook',
    sourceId: 'q2-2026-earnings-release',
    netSales: '$936 million to $946 million',
    adjustedEBITDA: '$145 million to $149 million',
    adjustedDilutedEPS: '$0.77 to $0.81',
  },
  {
    date: '2026-10-28',
    label: 'Narrowed and raised the low end of fiscal year 2026 outlook',
    sourceId: 'q3-2026-earnings-release',
    netSales: '$940 million to $948 million',
    adjustedEBITDA: '$146 million to $150 million',
    adjustedDilutedEPS: '$0.78 to $0.82',
  },
] as const;

export const PERIOD_LABELS: Record<string, string> = {
  FY2023: 'Fiscal year 2023 (ended December 31, 2023)',
  FY2024: 'Fiscal year 2024 (ended December 31, 2024)',
  FY2025: 'Fiscal year 2025 (ended December 31, 2025)',
  'Q3-2025': 'Third quarter 2025 (ended September 30, 2025)',
  'Q4-2025': 'Fourth quarter 2025 (ended December 31, 2025)',
  'Q1-2026': 'First quarter 2026 (ended March 31, 2026)',
  'Q2-2026': 'Second quarter 2026 (ended June 30, 2026)',
  'Q3-2026': 'Third quarter 2026 (ended September 30, 2026)',
  '9M-2025': 'Nine months ended September 30, 2025',
  '9M-2026': 'Nine months ended September 30, 2026',
  '2025-12-31': 'As of December 31, 2025',
  '2026-09-30': 'As of September 30, 2026',
};

export const quarterlyHighlights = {
  period: 'Q3 2026',
  periodEnd: 'September 30, 2026',
  releasedOn: '2026-10-28',
  sourceId: 'q3-2026-earnings-release',
  items: [
    { label: 'Net sales', value: '$256.3M', note: 'up 16.8% year over year' },
    { label: 'Gross margin', value: '56.8%', note: 'up 100 basis points year over year' },
    { label: 'Adjusted EBITDA', value: '$41.0M', note: '16.0% of net sales' },
    { label: 'Active members', value: '2.40M', note: 'up from 1.82M a year ago' },
  ],
} as const;
