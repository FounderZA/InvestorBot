import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.SMOKE_PORT ?? 4399);
const base = (process.env.SMOKE_BASE_URL || `http://127.0.0.1:${port}`).replace(/\/+$/, '');
const PROTOCOL_VERSION = '2025-06-18';

let serverProcess = null;
let serverOutput = '';

function startServer() {
  if (process.env.SMOKE_BASE_URL) return;
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const nodeDir = dirname(process.execPath);
  serverProcess = spawn(
    npm,
    ['run', 'dev', '--', '--port', String(port), '--host', '127.0.0.1', '--ignore-lock'],
    {
      cwd: root,
      env: {
        ...process.env,
        PATH: `${nodeDir}:${process.env.PATH ?? ''}`,
        // Keep the dev server in the foreground even when an agent runs this script.
        ASTRO_DEV_BACKGROUND: '0',
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  );
  const capture = (chunk) => {
    serverOutput = `${serverOutput}${chunk}`.slice(-8000);
  };
  serverProcess.stdout.on('data', capture);
  serverProcess.stderr.on('data', capture);
}

async function stopServer() {
  if (!serverProcess) return;
  serverProcess.kill('SIGTERM');
  await new Promise((resolve) => {
    const timer = setTimeout(() => {
      serverProcess?.kill('SIGKILL');
      resolve();
    }, 3000);
    serverProcess?.once('exit', () => {
      clearTimeout(timer);
      resolve();
    });
  });
}

async function waitForServer(timeoutMs = 60_000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const res = await fetch(`${base}/`, { method: 'GET' });
      if (res.status < 500) return;
    } catch {
      // not up yet
    }
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  throw new Error(`Server did not start at ${base}.\n${serverOutput}`);
}

let nextId = 1;

async function rpc(method, params, { notification = false } = {}) {
  const body = notification
    ? { jsonrpc: '2.0', method, ...(params ? { params } : {}) }
    : { jsonrpc: '2.0', id: nextId++, method, ...(params ? { params } : {}) };
  const res = await fetch(`${base}/api/mcp`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      'mcp-protocol-version': PROTOCOL_VERSION,
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (notification) return { status: res.status, data: null };
  const contentType = res.headers.get('content-type') ?? '';
  let data = null;
  if (contentType.includes('text/event-stream')) {
    const lines = text
      .split('\n')
      .filter((line) => line.startsWith('data:'))
      .map((line) => line.slice(5).trim());
    const payload = lines.reverse().find((line) => line.includes('"jsonrpc"'));
    data = payload ? JSON.parse(payload) : null;
  } else if (text.trim()) {
    data = JSON.parse(text);
  }
  return { status: res.status, data };
}

let failures = 0;

function check(condition, label, detail) {
  if (condition) {
    console.log(`  ok   ${label}`);
  } else {
    failures += 1;
    console.log(`  FAIL ${label}${detail ? `\n       ${detail}` : ''}`);
  }
}

async function callTool(name, args) {
  const res = await rpc('tools/call', { name, arguments: args ?? {} });
  const result = res.data?.result;
  const text = result?.content?.find((block) => block.type === 'text')?.text ?? '';
  let payload = null;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = null;
  }
  return { status: res.status, result, payload, text, error: res.data?.error };
}

function collectObjects(value, predicate, out = []) {
  if (Array.isArray(value)) {
    for (const item of value) collectObjects(item, predicate, out);
  } else if (value && typeof value === 'object') {
    if (predicate(value)) out.push(value);
    for (const item of Object.values(value)) collectObjects(item, predicate, out);
  }
  return out;
}

const isSourceRef = (value) =>
  typeof value.url === 'string' &&
  typeof value.title === 'string' &&
  typeof value.filedOn === 'string' &&
  typeof value.badge === 'string';

async function main() {
  startServer();
  await waitForServer();

  console.log('POST /api/mcp initialize');
  const init = await rpc('initialize', {
    protocolVersion: PROTOCOL_VERSION,
    capabilities: {},
    clientInfo: { name: 'investorbot-smoke', version: '1.0.0' },
  });
  check(init.status === 200, 'initialize returns 200', `status ${init.status}`);
  check(init.data?.result?.serverInfo?.name === 'happyco-ir', 'server identifies as happyco-ir');
  check(typeof init.data?.result?.instructions === 'string' && init.data.result.instructions.length > 40, 'server exposes instructions');

  const initialized = await rpc('notifications/initialized', undefined, { notification: true });
  check(initialized.status === 202 || initialized.status === 200, 'initialized notification accepted', `status ${initialized.status}`);

  console.log('POST /api/mcp tools/list');
  const list = await rpc('tools/list');
  const toolNames = (list.data?.result?.tools ?? []).map((tool) => tool.name).sort();
  const expectedTools = [
    'get_company_overview',
    'get_financials',
    'get_guidance',
    'get_operating_metrics',
    'get_stock_snapshot',
    'list_events',
    'search_disclosures',
  ];
  check(JSON.stringify(toolNames) === JSON.stringify(expectedTools), 'tools/list exposes the 7 IR tools', JSON.stringify(toolNames));
  for (const tool of list.data?.result?.tools ?? []) {
    check(tool.annotations?.readOnlyHint === true, `${tool.name} is annotated read-only`);
  }

  console.log('tools/call get_company_overview');
  const overview = await callTool('get_company_overview');
  check(!overview.result?.isError, 'overview succeeds');
  check(overview.payload?.company?.ticker === 'HAPY', 'overview ticker is HAPY');
  check(overview.payload?.company?.leadership?.some((person) => person.name === 'Daniel Okafor'), 'overview lists CFO Daniel Okafor');
  const overviewSources = collectObjects(overview.payload, isSourceRef);
  check(overviewSources.length >= 2 && overviewSources.every((source) => source.url.startsWith(base)), 'overview sources use the request origin');

  console.log('tools/call get_stock_snapshot');
  const stock = await callTool('get_stock_snapshot');
  check(stock.payload?.price === '$24.50', 'stock price formatted as $24.50');
  check(stock.payload?.marketCap === '$2,842 million', 'market cap formatted as $2,842 million');
  check(collectObjects(stock.payload, isSourceRef).length === 0, 'stock snapshot has no citations');

  console.log('tools/call search_disclosures');
  const search = await callTool('search_disclosures', { query: 'Q3 2026 net sales growth', limit: 4 });
  check(!search.result?.isError, 'search succeeds');
  check(search.payload?.count >= 1 && search.payload?.count <= 4, 'search respects limit');
  check(search.payload?.results?.[0]?.sourceId === 'q3-2026-earnings-release', 'top hit is the Q3 2026 earnings release', JSON.stringify(search.payload?.results?.[0]));
  check(search.payload?.results?.every((hit) => hit.url?.startsWith(`${base}/happyco/disclosures/`)), 'search hits have absolute urls');
  check(search.payload?.results?.some((hit) => hit.snippet?.length > 40), 'search hits carry snippets');

  const dividend = await callTool('search_disclosures', { query: 'dividend', limit: 3 });
  check(dividend.payload?.count >= 1, 'dividend query returns hits');
  const buyback = await callTool('search_disclosures', { query: 'share repurchase program', forms: ['10-Q'], limit: 3 });
  check(buyback.payload?.results?.every((hit) => hit.badge === '10-Q'), 'forms filter restricts results to 10-Q');
  const cfo = await callTool('search_disclosures', { query: 'CFO transition', limit: 3 });
  check(cfo.payload?.results?.[0]?.sourceId === '8-k-cfo-transition', 'CFO query finds the 8-K', JSON.stringify(cfo.payload?.results?.[0]));
  const empty = await callTool('search_disclosures', { query: 'zzzzqqqxx', limit: 3 });
  check(empty.payload?.count === 0 && typeof empty.payload?.note === 'string', 'empty search explains itself');

  console.log('tools/call get_financials');
  const q3 = await callTool('get_financials', { period: 'Q3-2026' });
  const income = q3.payload?.statements?.income;
  check(income?.lineItems?.find((item) => item.label === 'Net sales')?.formatted === '$256.3 million', 'Q3 2026 net sales is $256.3 million');
  check(income?.grossMargin === '56.8%', 'Q3 2026 gross margin is 56.8%');
  check(income?.effectiveTaxRate === '40.1%', 'Q3 2026 effective tax rate is 40.1%');
  check(Boolean(q3.payload?.statements?.segments), 'Q3-2026 bundles segment results');
  check(collectObjects(q3.payload, isSourceRef).length >= 2, 'get_financials returns citable sources');

  const balance = await callTool('get_financials', { period: '2026-09-30', statement: 'balance' });
  check(balance.payload?.statements?.balance?.lineItems?.find((item) => item.label === 'Cash and cash equivalents')?.formatted === '$214.6 million', 'cash is $214.6 million at 2026-09-30');
  check(!balance.payload?.statements?.income, 'statement filter returns only the balance sheet');

  const cashflow = await callTool('get_financials', { period: '9M-2026', statement: 'cashflow' });
  check(cashflow.payload?.statements?.cashflow?.lineItems?.find((item) => item.label === 'Free cash flow')?.formatted === '$64.3 million', '9M 2026 free cash flow is $64.3 million');

  const mismatch = await callTool('get_financials', { period: 'Q3-2026', statement: 'balance' });
  check(mismatch.result?.isError === true && typeof mismatch.payload?.error === 'string', 'missing statement returns an explanatory error');

  const nineMonths = await callTool('get_financials', { period: '9M-2026', statement: 'income' });
  const nineItems = nineMonths.payload?.statements?.income?.lineItems ?? [];
  check(nineItems.find((item) => item.label === 'Net income')?.formatted === '$52.9 million', '9M 2026 net income is $52.9 million');

  console.log('tools/call get_operating_metrics');
  const metrics = await callTool('get_operating_metrics', { period: 'Q3-2026' });
  const q3Metrics = metrics.payload?.periods?.[0];
  check(q3Metrics?.adjustedEBITDA === '$41.0 million', 'Q3 2026 adjusted EBITDA is $41.0 million');
  check(q3Metrics?.adjustedDilutedEPS === '$0.22', 'Q3 2026 adjusted diluted EPS is $0.22');
  check(q3Metrics?.activeMembers === '2.40 million', 'Q3 2026 active members is 2.40 million');
  check(q3Metrics?.directToConsumerShare === '31%', 'Q3 2026 DTC share is 31%');
  const allMetrics = await callTool('get_operating_metrics');
  check(allMetrics.payload?.periods?.length === 8, 'omitting period returns all 8 periods');

  console.log('tools/call get_guidance');
  const guidance = await callTool('get_guidance');
  const netSalesGuidance = guidance.payload?.outlook?.find((item) => item.metric === 'Net sales');
  check(netSalesGuidance?.range === '$940 million to $948 million', 'FY2026 net sales guidance range is current');
  check(guidance.payload?.history?.length === 3, 'guidance history has three updates');

  console.log('tools/call list_events');
  const allEvents = await callTool('list_events');
  check(allEvents.payload?.count === 5, 'all events returns 5 entries');
  const upcoming = await callTool('list_events', { upcomingOnly: true });
  check(upcoming.payload?.count === 3 && upcoming.payload.events.every((event) => event.status === 'upcoming'), 'upcomingOnly returns the 3 upcoming events');
  check(upcoming.payload?.events?.[0]?.dateLabel === 'February 24, 2027', 'event dates are formatted for reading');

  console.log('error handling');
  const badTool = await rpc('tools/call', { name: 'drop_table', arguments: {} });
  check(Boolean(badTool.data?.error), 'unknown tool returns a JSON-RPC error');

  const getRes = await fetch(`${base}/api/mcp`, { method: 'GET' });
  check(getRes.status === 405, 'GET /api/mcp returns 405', `status ${getRes.status}`);

  console.log(failures === 0 ? '\nMCP smoke test passed.' : `\nMCP smoke test failed: ${failures} check(s).`);
}

try {
  await main();
} catch (error) {
  failures += 1;
  console.error(`\nSmoke test crashed: ${error instanceof Error ? error.stack : error}`);
  if (serverOutput) console.error(`\nServer output (tail):\n${serverOutput}`);
} finally {
  await stopServer();
}

process.exit(failures === 0 ? 0 : 1);
