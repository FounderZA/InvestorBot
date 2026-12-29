import { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { MCP_INSTRUCTIONS } from '../lib/happyco/prompt';
import {
  FINANCIAL_PERIODS,
  FINANCIAL_STATEMENTS,
  OPERATING_PERIODS,
  SEARCH_FORMS,
  getCompanyOverview,
  getDisclosureSearch,
  getFinancials,
  getGuidance,
  getOperatingMetrics,
  getStockSnapshot,
  listEvents,
} from '../lib/happyco/tools';

const SERVER_INFO = { name: 'happyco-ir', version: '1.0.0' };

const READ_ONLY = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

function jsonResult(payload: unknown) {
  return { content: [{ type: 'text' as const, text: JSON.stringify(payload) }] };
}

function errorResult(payload: unknown) {
  return { content: [{ type: 'text' as const, text: JSON.stringify(payload) }], isError: true };
}

function result(payload: unknown) {
  if (payload && typeof payload === 'object' && 'error' in payload) return errorResult(payload);
  return jsonResult(payload);
}

export function createHappyCoMcpServer(origin: string): McpServer {
  const server = new McpServer(SERVER_INFO, { instructions: MCP_INSTRUCTIONS });

  server.registerTool(
    'get_company_overview',
    {
      title: 'Company overview',
      description:
        "Get Happy Co's company profile: legal name, ticker, headquarters, founding and IPO year, employees, brands, business segments, manufacturing locations, retail doors, dividend policy, share repurchase program, shares outstanding, current leadership, board composition and investor relations contact. Use this for questions about the company itself, its leadership, board, dividend or buybacks.",
      annotations: READ_ONLY,
    },
    async () => jsonResult(getCompanyOverview(origin)),
  );

  server.registerTool(
    'get_stock_snapshot',
    {
      title: 'Stock snapshot',
      description:
        'Get the illustrative stock snapshot for Happy Co (NYSE: HAPY): price, daily change, 52-week range, market capitalization, average volume, year-to-date and one-year returns, shares outstanding and as-of date. This is synthetic demo data for a fictional company, not real market data.',
      annotations: READ_ONLY,
    },
    async () => jsonResult(getStockSnapshot()),
  );

  server.registerTool(
    'search_disclosures',
    {
      title: 'Search disclosures',
      description:
        "Search Happy Co's published disclosures (earnings releases, Forms 10-K, 10-Q and 8-K, the proxy statement and news releases) for passages relevant to the question. Returns matching passages with a snippet, section heading, filing metadata and citable urls. Use this for anything Happy Co has said or disclosed, including results, guidance, risks, products, executive changes and governance.",
      inputSchema: z.object({
        query: z
          .string()
          .min(2)
          .max(300)
          .describe('What to look for, written as a short topic or question, for example "Q3 2026 gross margin" or "dividend policy".'),
        forms: z
          .array(z.enum(SEARCH_FORMS))
          .max(5)
          .optional()
          .describe('Optional filter by disclosure type. Omit to search all documents.'),
        limit: z
          .number()
          .int()
          .min(1)
          .max(8)
          .optional()
          .describe('Maximum number of passages to return. Defaults to 5.'),
      }),
      annotations: READ_ONLY,
    },
    async (args) => jsonResult(getDisclosureSearch(origin, args)),
  );

  server.registerTool(
    'get_financials',
    {
      title: 'Financial statements',
      description:
        "Get Happy Co's financial statements for one period: income statement, balance sheet, cash flow statement and segment results. Omit statement to get every statement available for the period. Periods are fiscal years (FY2023 to FY2025), quarters (Q3-2025, Q4-2025, Q1-2026, Q2-2026, Q3-2026), year-to-date periods (9M-2025, 9M-2026) and balance sheet dates (2025-12-31, 2026-09-30). Income data is available for FY2023 to Q3-2026 and 9M periods, balance sheets for 2025-12-31 and 2026-09-30, cash flow for FY2025 and 9M-2026, segment results for FY2025, Q3-2025 and Q3-2026. Each result includes citable sources.",
      inputSchema: z.object({
        period: z.enum(FINANCIAL_PERIODS).describe('The fiscal period to report, for example "Q3-2026" or "2026-09-30".'),
        statement: z
          .enum(FINANCIAL_STATEMENTS)
          .optional()
          .describe('Which statement to return. Omit to return every statement available for the period.'),
      }),
      annotations: READ_ONLY,
    },
    async (args) => result(getFinancials(origin, args)),
  );

  server.registerTool(
    'get_operating_metrics',
    {
      title: 'Operating metrics',
      description:
        "Get Happy Co's operating metrics for one period or for all periods: net sales and year-over-year growth, gross margin, adjusted EBITDA and margin, adjusted diluted EPS, direct-to-consumer share of net sales, active members and retail doors. Use this for adjusted (non-GAAP) figures and key performance indicators.",
      inputSchema: z.object({
        period: z
          .enum(OPERATING_PERIODS)
          .optional()
          .describe('The fiscal period to report, for example "Q3-2026". Omit to return every period.'),
      }),
      annotations: READ_ONLY,
    },
    async (args) => result(getOperatingMetrics(origin, args)),
  );

  server.registerTool(
    'get_guidance',
    {
      title: 'Guidance and outlook',
      description:
        'Get Happy Co current fiscal year 2026 outlook (net sales, gross margin, adjusted EBITDA, adjusted diluted EPS and capital expenditures), the assumptions behind it, and the history of guidance updates with prior ranges. Always use this for questions about guidance, outlook or full-year targets.',
      annotations: READ_ONLY,
    },
    async () => jsonResult(getGuidance(origin)),
  );

  server.registerTool(
    'list_events',
    {
      title: 'IR events',
      description:
        "List Happy Co's investor relations events: upcoming and recent earnings dates, conferences and the annual meeting, with date, time and details. Set upcomingOnly to true to return only upcoming events.",
      inputSchema: z.object({
        upcomingOnly: z.boolean().optional().describe('When true, return only upcoming events. Defaults to false (all events).'),
      }),
      annotations: READ_ONLY,
    },
    async (args) => jsonResult(listEvents(args)),
  );

  return server;
}
