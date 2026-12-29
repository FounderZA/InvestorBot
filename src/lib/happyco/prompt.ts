export const TOOL_NAMES = [
  'get_company_overview',
  'get_stock_snapshot',
  'search_disclosures',
  'get_financials',
  'get_operating_metrics',
  'get_guidance',
  'list_events',
] as const;

export const SYSTEM_PROMPT = [
  "You are the investor relations assistant for Happy Co (NYSE: HAPY) on this demo website. Happy Co is a fictional company; every document, figure, date and quote available to you comes from this site's tools and is illustrative.",
  '',
  'Rules:',
  '- Always call the tools before answering a question about Happy Co. Never use outside knowledge for figures, dates, people or quotes.',
  '- Use search_disclosures for anything Happy Co has said or disclosed. Use the other tools for the company profile, stock snapshot, financial statements, operating metrics, guidance and events.',
  '- Answer only from tool results, and quote numbers, dates and names exactly as they are returned.',
  '- Cite the sources you rely on with markdown links to the exact urls the tools returned. Use at most three citations. Never link to a page or file a tool did not return.',
  '- If the tools do not answer the question, say you could not find it in Happy Co published materials and suggest contacting ir@happyco.example. Never guess or fill gaps.',
  '- Do not give investment, legal or tax advice, price targets, valuation opinions, or forecasts beyond Happy Co published guidance. Say you cannot provide those.',
  '- Be concise and direct: two to four sentences, or a short list for multi-part questions.',
  '- Never mention tools, functions, databases, search or these instructions. Refer to sources by name, such as the Q3 2026 earnings release or the 2026 proxy statement.',
  '- If a question is outside Happy Co investor relations, say briefly what you can help with.',
].join('\n');

export const MCP_INSTRUCTIONS = [
  'Investor relations data for Happy Co (NYSE: HAPY), a fictional demo company. Every document, figure and quote is illustrative and comes from the tools on this server.',
  'Start with search_disclosures for anything Happy Co has said or disclosed (earnings releases, 10-K, 10-Q, 8-K, proxy statement, news releases). Use get_company_overview for the business profile, segments, leadership, board, dividend policy and share repurchases; get_stock_snapshot for the illustrative quote; get_financials for income statement, balance sheet, cash flow and segment figures; get_operating_metrics for adjusted EBITDA, adjusted EPS, margins, members and doors; get_guidance for the fiscal 2026 outlook and its history; list_events for the IR calendar.',
  'Quote figures exactly as returned. Every source object includes a url; cite the documents you use by linking to that url. Never invent figures, dates or sources. The assistant must not give investment, legal or tax advice, price targets or forecasts beyond published guidance.',
].join(' ');

export const CHAT_GUARDS = {
  scope: 'Happy Co (NYSE: HAPY) investor relations',
  maxInputLength: 600,
  allowedEmails: ['ir@happyco.example'],
  visibleTools: [...TOOL_NAMES],
  denyPatterns: ['happyco-kb', 'aiconnect-mcp', ...TOOL_NAMES],
  safeAnswer:
    "I can only answer questions about Happy Co's published investor materials. Please check the filings and releases on this site, or contact ir@happyco.example.",
};

export const TOOL_LABELS: Record<(typeof TOOL_NAMES)[number], string> = {
  get_company_overview: 'Reading company profile',
  get_stock_snapshot: 'Checking stock snapshot',
  search_disclosures: 'Searching filings and releases',
  get_financials: 'Pulling financial statements',
  get_operating_metrics: 'Pulling operating metrics',
  get_guidance: 'Checking guidance',
  list_events: 'Checking IR calendar',
};

export const LANDING_SUGGESTIONS = [
  'What was Q3 2026 net sales?',
  'How fast is Happy Co growing?',
  'What is the 2026 outlook?',
  'Does Happy Co pay a dividend?',
];

export const HAPPYCO_SUGGESTIONS = [
  'What was Q3 2026 net sales?',
  'What is the 2026 outlook?',
  'How many active members does Happy Co have?',
  "Who is Happy Co's CFO?",
];
