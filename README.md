# InvestorBot

**Verified AI answers for investor relations.**

InvestorBot is a reference implementation of a citation-grounded AI assistant for an Investor Relations website, built on [TensorPass AI Connect](https://tensorpass.app/docs/modules/web-components) and an open MCP server. A visitor asks about results, guidance, dividends or filings; the assistant answers only from published disclosures and backs every answer with links to the source documents.

This repository contains two connected things:

1. **The InvestorBot marketing site** at `/` — the product story, how it works, pricing (illustrative) and an inline live chat demo.
2. **The Happy Co investor relations demo** — a complete mock IR site for *Happy Co (NYSE: HAPY)*, a fictional public company, with results, financials, guidance, events, a share quote, eight disclosure pages and an "Ask IR" popup.

> **Demo disclaimer:** Happy Co is fictional. Every document, figure, date, quote, event and share price is synthetic and illustrative. Nothing in this demo is investment, legal or tax advice, a real offer, or real market data.

<img src="public/screenshot.png" alt="Project screenshot">
Happy Co Investor Relations demo with the Ask IR assistant open
---

## Contents

- [What is InvestorBot?](#what-is-investorbot)
- [What is in the demo](#what-is-in-the-demo)
- [How it works](#how-it-works)
- [Architecture](#architecture)
- [TensorPass AI Connect integration](#tensorpass-ai-connect-integration)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [Scripts](#scripts)
- [Testing and checks](#testing-and-checks)
- [Deployment](#deployment)
- [Editing content and extending the demo](#editing-content-and-extending-the-demo)
- [Limitations](#limitations)
- [Placeholders to replace before launch](#placeholders-to-replace-before-launch)
- [Third-party notices](#third-party-notices)

---

## What is InvestorBot?

IR teams publish a large amount of accurate information — earnings releases, 10-Ks, 10-Qs, 8-Ks, proxy statements and news releases — but investors increasingly ask AI assistants first. When those assistants cannot find the source, they can fill the gap with something plausible. A filing is not an answer either: an investor wants the number, the context and the page it came from.

InvestorBot solves both problems by giving an IR site a scoped assistant that can only answer through tools built from the company's own published materials:

- **Grounded:** the assistant is instructed to call tools before answering and never to use outside knowledge for figures, dates, people or quotes.
- **Cited:** every retrieval tool returns source URLs. The page renders citation cards under each answer that link to the source document; search hits also carry section-level anchor URLs the assistant can cite.
- **Read-only and MCP-native:** documents become seven read-only tools on an MCP endpoint at `/api/mcp`. There are no write tools, no open-web browsing and no vector database to operate.
- **Guarded:** prompts, tool visibility, denied patterns and a safe fallback are explicit in code, and TensorPass's built-in question/answer guards apply as well.
- **On your site, in your design:** the chat is a Web Component, styled through plain CSS custom properties. Citation cards are rendered into the page's light DOM, not an iframe.

**Intended users:** IR teams (answer routine questions with receipts), CFO and FP&A teams (keep one version of the numbers and stay inside disclosed information), and web teams (ship with a script tag, an endpoint and CSS variables).

The pricing page on `/` (Starter, Growth, Enterprise) is placeholder marketing copy for the demo and is not wired to billing.

## What is in the demo

| Route | What it shows |
| --- | --- |
| `/` | InvestorBot landing page with product story, how-it-works terminal mockup, guardrails, audiences, pricing, FAQ and the inline chat `#landing-chat`. |
| `/happyco` | Happy Co IR home: hero and Q3 2026 highlights, news, results table, segment mix, balance sheet and cash flow, fiscal 2026 guidance and outlook history, IR events, filings, illustrative stock snapshot and IR contact. The floating **Ask IR** button opens the popup chat `#ir-chat`. |
| `/happyco/disclosures/<slug>` | Eight standalone disclosure pages generated from Markdown, with breadcrumb, metadata, table of contents, prose, related filings and an Ask IR card. |
| `/api/mcp` | The read-only MCP server used by both chats. Streamable HTTP JSON-RPC. |
| `/404.html` | A simple not-found page linking back to the two sections. |

The happy path to try with a configured TensorPass key:

1. Open `/happyco` and click **Ask IR**.
2. Ask: *"How did Q3 look, and what is the 2026 outlook?"* — the assistant should call `search_disclosures` and `get_guidance`, answer with the published figures and show citation cards under the answer.
3. Ask something outside scope or not disclosed: *"What is the 2027 revenue forecast?"* — it should decline or say it could not find it in Happy Co's published materials.
4. On `/`, the same assistant sits inline in the hero.

The knowledge base covers **8 documents** broken into **52 passages**:

| Document | Badge | Filed |
| --- | --- | --- |
| Q3 2026 Form 10-Q | 10-Q | 2026-10-29 |
| Q3 2026 earnings release | 8-K | 2026-10-28 |
| Sunny Oat launch news release | News | 2026-09-22 |
| CFO transition Form 8-K | 8-K | 2026-09-08 |
| Q2 2026 earnings release | 8-K | 2026-07-29 |
| 2026 proxy statement summary | Proxy | 2026-04-02 |
| Fiscal 2025 Form 10-K | 10-K | 2026-02-18 |
| Q4 2025 earnings release | 8-K | 2026-02-18 |

## How it works

```text
01 Load published disclosures   Markdown releases and filings become passages, each tied to its document and section.
02 Publish a read-only MCP API  The passages and structured data become seven retrieval tools at /api/mcp.
03 Drop the assistant on-site   One Web Component, styled with your fonts and colors, renders answers and citation cards.
04 Keep the answers honest      TensorPass guards and scoped prompts decline out-of-scope questions and point to IR contact.
```

A typical question follows this path:

```mermaid
flowchart LR
  V["Visitor"] --> W["aiconnect-chat<br/>inline on /, popup on /happyco"]
  W -->|"question"| AC["TensorPass AI Connect<br/>chat runtime, model, guards"]
  AC -->|"MCP JSON-RPC"| EP["POST /api/mcp<br/>Astro on-demand endpoint"]
  EP --> TOOLS["7 read-only MCP tools"]
  TOOLS --> KB["happyco-kb.json<br/>8 documents, 52 passages"]
  TOOLS --> DATA["Structured data<br/>company, financials, stock, events"]
  TOOLS -->|"tool results with source URLs"| AC
  AC -->|"grounded answer"| W
  W -->|"renderToolResults"| CARDS["Citation cards in the page DOM"]
```

## Architecture

InvestorBot is an Astro 7 application with plain CSS and vanilla TypeScript. All pages are prerendered at build time; only the MCP endpoint is rendered on demand.

### Components

| Component | Location | Role |
| --- | --- | --- |
| Marketing site | `src/pages/index.astro`, `src/layouts/MarketingLayout.astro`, `src/styles/marketing.css` | Product landing page and inline chat placement. |
| Happy Co IR site | `src/pages/happyco/`, `src/layouts/HappyCoLayout.astro`, `src/styles/happyco.css` | Mock IR home, disclosure pages and popup chat placement. |
| Knowledge base builder | `scripts/build-kb.mjs` → `src/generated/happyco-kb.json` | Splits disclosure Markdown at `##`/`###` into passages; validates dates; writes documents and passages. |
| Disclosure content | `src/content/disclosures/*.md`, `src/content.config.ts` | Authored documents rendered as pages and indexed into the KB. |
| Structured data | `src/data/happyco/{company,financials,stock,events}.ts` | Single source of truth for company facts, statements, guidance, quote and IR calendar. |
| Tool layer | `src/lib/happyco/{tools,search,kb,format}.ts` | Builds JSON tool payloads, BM25 search, source references and formatting. |
| Prompts and guards | `src/lib/happyco/prompt.ts` | System prompt, MCP instructions, guard object, tool labels and suggestion chips. |
| MCP server | `src/server/happyco-mcp.ts`, `src/pages/api/mcp.ts` | Registers seven tools and exposes them at `/api/mcp`. |
| Chat integration | `src/scripts/ir-chat.ts` | Attaches the citation renderer to every chat element and wires the Ask IR buttons and popup launcher. |
| Styles | `src/styles/{base,marketing,happyco}.css` | Reset, accessibility, citation cards, both themes and responsive layouts. |
| Vendored AI Connect | `public/vendor/tensorpass/` | AI Connect elements and MCP client, copied from the pinned npm package. |

### Request lifecycle

1. A visitor opens a chat, types a question and submits it.
2. `<aiconnect-chat>` (served by TensorPass AI Connect in the browser) sends the question to the AI Connect service with the configured prompt, suggestions, tool labels, guards and MCP URL.
3. The model decides which of the seven tools to call. AI Connect sends MCP JSON-RPC requests to `POST /api/mcp` on the same origin.
4. The Astro endpoint applies rate limiting, resolves the public origin, builds a fresh MCP server per request and hands the request to `createMcpHandler`.
5. The tool reads from the generated KB, the structured data modules or the search index, and returns JSON as text content. Every retrieval result includes an array of `sources` with absolute URLs.
6. AI Connect runs its guard pipeline and returns the answer plus the tool turns to the element.
7. For each answer, `renderToolResults` collects source objects from the tool results, chooses up to four and renders citation cards directly below the answer. The answer can link to any URL that appeared in a tool result; links are restricted by AI Connect's guard rules.

### Repository map

```text
.
├── astro.config.mjs              Astro config; Node standalone (default) or Vercel adapter
├── package.json                  Scripts and dependencies
├── tsconfig.json
├── .env.example                  Documented environment variables
├── public/
│   ├── favicon.svg
│   └── vendor/tensorpass/        Vendored AI Connect 0.1.30 + LICENSE + NOTICE
├── scripts/
│   ├── build-kb.mjs              Markdown → happyco-kb.json
│   ├── vendor-elements.mjs       Copy pinned AI Connect files into public/vendor
│   ├── write-wellknown.mjs       Publish .well-known/tensorpass-site.txt when keyed
│   └── smoke-mcp.mjs             End-to-end MCP contract test
├── src/
│   ├── config/site.ts            Product config, demo metadata, public env values
│   ├── content.config.ts         Disclosures collection schema
│   ├── content/disclosures/      8 disclosure Markdown files
│   ├── data/happyco/             Synthetic company, financial, stock and event data
│   ├── generated/happyco-kb.json Generated KB consumed by the tool layer (8 docs / 52 passages)
│   ├── layouts/                  MarketingLayout.astro, HappyCoLayout.astro
│   ├── lib/happyco/              types, kb, format, search, tools, prompt
│   ├── pages/
│   │   ├── index.astro           InvestorBot landing page
│   │   ├── 404.astro
│   │   ├── api/mcp.ts            MCP endpoint (on demand, prerender = false)
│   │   └── happyco/              IR home + disclosures/[slug].astro
│   ├── scripts/ir-chat.ts        Chat launcher wiring + citation cards
│   ├── server/happyco-mcp.ts     MCP tool registration
│   └── styles/                   base.css, marketing.css, happyco.css
└── tests/happyco.test.ts         Vitest suite for KB, tools, search, prompts
```

## TensorPass AI Connect integration

TensorPass AI Connect provides the chat interface and model orchestration as Web Components. InvestorBot supplies the site, the server-side retrieval tools, the prompts and the custom citation experience.

### Division of responsibilities

| Piece | Provided by |
| --- | --- |
| Chat UI, model calls, conversation handling, built-in guards, free answers, Sign in with TensorPass, Explore listing and the TensorPass connector for Claude/ChatGPT | TensorPass AI Connect |
| Chat placement, visual theming, prompts, guard configuration, custom citation cards, custom Ask IR launcher | This repository |
| MCP tool schemas, data access, search, source URLs, origin handling, rate limiting | This repository |
| Knowledge base, synthetic company data, disclosure pages, marketing site | This repository |

### 1. Vendoring and loading the elements

The project pins `@tensorpass/aiconnect-elements@0.1.30` and copies the browser files into `public/vendor/tensorpass/` so the site does not depend on a third-party CDN at runtime:

```bash
npm run vendor:copy
```

This copies `aiconnect-elements.js`, `aiconnect-mcp.js`, `LICENSE` and `NOTICE`. Both layouts load the main script once, deferred, in `<head>`:

```html
<script is:inline defer src="/vendor/tensorpass/aiconnect-elements.js"></script>
```

The element loads `aiconnect-mcp.js` from its own folder on the first question to the MCP server, so both files must stay side by side. The script auto-defines the custom elements `<aiconnect-chat>` and `<aiconnect-search>`. No React, bundler entry or CDN is needed.

To upgrade AI Connect: update the pinned version in `package.json`, run `npm install`, then `npm run vendor:copy`. Keep the scripts and the package in lockstep.

### 2. Placing the chat on the page

**Landing page — inline chat** (`src/pages/index.astro`):

```astro
<aiconnect-chat
  id="landing-chat"
  variant="inline"
  mcp={demo.mcpPath}
  site-key={site.tensorpassSiteKey || undefined}
  heading="Ask the Happy Co IR assistant"
  intro="Happy Co (NYSE: HAPY) is the fictional company behind this demo. ..."
  placeholder="Ask about Q3 2026 results, guidance or dividends..."
  suggestions={suggestions}
  tool-labels={toolLabels}
  system={SYSTEM_PROMPT}
  guards={guards}
  locale="en"
></aiconnect-chat>
```

**Happy Co IR site — popup chat** (`src/layouts/HappyCoLayout.astro`):

```astro
<aiconnect-chat
  id="ir-chat"
  variant="popup"
  hide-launcher
  mcp={demo.mcpPath}
  site-key={site.tensorpassSiteKey || undefined}
  heading="Ask Happy Co IR"
  intro="Ask about our results, guidance or filings. ..."
  placeholder="Ask about Q3 2026 results, guidance or dividends..."
  suggestions={suggestions}
  tool-labels={toolLabels}
  system={SYSTEM_PROMPT}
  guards={guards}
  locale="en"
></aiconnect-chat>
```

Attributes used by this project:

| Attribute | Value here | Why |
| --- | --- | --- |
| `variant` | `inline` on `/`, `popup` on `/happyco` | Inline card in the hero; floating panel on the IR site. |
| `mcp` | `/api/mcp` | Same-origin MCP endpoint the element calls for tool use. |
| `site-key` | `PUBLIC_TENSORPASS_SITE_KEY`, omitted when empty | Enables free answers, sign-in, Explore and connector listing. |
| `heading`, `intro`, `placeholder` | Product-specific copy | Sets the chat's visible copy. |
| `suggestions` | JSON array from `prompt.ts` | Question chips tailored to the demo. |
| `tool-labels` | JSON map of all seven tool names | Friendly progress labels while tools run (for example "Searching filings and releases"). |
| `system` | `SYSTEM_PROMPT` | The IR-specific instructions given to the model. |
| `guards` | `CHAT_GUARDS` JSON | Scope, length, allow-lists and safe fallback. |
| `locale` | `en` | UI language. |
| `hide-launcher` | On the popup only | The built-in floating button is replaced by the site's own **Ask IR** controls. |

Astro renders the JSON props as HTML attributes; `undefined` for `site-key` omits the attribute entirely.

### 3. Theming and custom launcher

Both themes override AI Connect's public CSS custom properties on their root scope (`.mk` for the cobalt/paper marketing site, `.hc` for the tomato/cream Happy Co site). Variables overridden include `--aic-font`, `--aic-ink`, `--aic-muted`, `--aic-surface`, `--aic-ground`, `--aic-border`, `--aic-accent`, `--aic-accent-ink`, `--aic-focus`, `--aic-radius`, `--aic-halo`, `--aic-layer`, the `--aic-cyan*` ramp and the inline/popup sizing (`--aic-inline-height`, `--aic-popup-width`, `--aic-popup-height`).

Because the popup is configured with `hide-launcher`, the Happy Co layout adds its own floating `.hc-fab` button and an **Ask IR** button in the header. `src/scripts/ir-chat.ts` handles the interaction:

- waits for `customElements.whenDefined('aiconnect-chat')`, then attaches `renderToolResults` to every chat element;
- listens for clicks on `[data-ir-chat-open]`, targets the chat in `data-ir-chat-target`, and calls the element's `show()` / `hide()` methods (falling back to toggling the `open` attribute);
- listens for the element's bubbling `aiconnect-toggle` event to keep `aria-expanded`, the header label and the `html.ir-chat-open` class in sync.

### 4. The MCP endpoint

`src/pages/api/mcp.ts` is the only on-demand route (`export const prerender = false`) and exports `ALL` so every HTTP method passes through the same logic.

- **SDK:** `@modelcontextprotocol/server` (`McpServer`, `registerTool`, `createMcpHandler`). Each request constructs a fresh server with the resolved request origin, so source URLs match the site the visitor is on.
- **Server info:** name `happyco-ir`, version `1.0.0`. The server-level `instructions` come from `MCP_INSTRUCTIONS`.
- **Transport:** MCP over HTTP (streamable HTTP). `GET` and `DELETE` requests are rejected by the handler with `405`; clients use `POST` with `Accept: application/json, text/event-stream`.
- **Origin resolution:** if `PUBLIC_SITE_URL` is set and is not a local address it wins. Otherwise the endpoint uses `x-forwarded-host` / `x-forwarded-proto` (first value), then the `Host` header, then the request URL, falling back to `PUBLIC_SITE_URL` or `http://localhost:4321`. This keeps source links correct behind proxies and on the Node standalone server.
- **Rate limiting:** in-memory fixed 60-second window of **60 requests per minute per client**, keyed by the first `x-forwarded-for` entry, then `x-real-ip`, then `local`. Exceeding the limit returns HTTP `429` with a JSON-RPC error and a `Retry-After` header. Expired entries are pruned when the map exceeds 5,000 keys.
- **Errors:** missing data returns a structured payload as an `isError: true` tool result (so the assistant can explain the gap), while invalid arguments are rejected by the Zod input schemas before the handler runs.

### 5. The seven MCP tools

All tools are registered in `src/server/happyco-mcp.ts` with `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true` and `openWorldHint: false`.

| Tool | Answers questions about | Inputs | Returns |
| --- | --- | --- | --- |
| `get_company_overview` | Company profile, brands, segments, locations, retail doors, leadership, board, dividend policy, buyback, shares outstanding, IR contact | none | Company object + sources |
| `get_stock_snapshot` | Illustrative quote, daily change, 52-week range, market cap, volume, YTD/one-year returns | none | Snapshot object (no sources) |
| `search_disclosures` | Anything Happy Co has said or disclosed, including results, guidance, risks, products, executive changes and governance | `query` (2–300 chars), optional `forms` array (`10-K`, `10-Q`, `8-K`, `News`, `Proxy`), optional `limit` (1–8, default 5) | Ranked passage hits with section, snippet, score, badge, filing date, document `url` and, when the passage has an anchor, `anchorUrl`; plus an explanatory `note` when nothing matches |
| `get_financials` | Income statement, balance sheet, cash flow and segment results | `period` (enum such as `Q3-2026`, `FY2025`, `9M-2026`, `2026-09-30`), optional `statement` (`income`, `balance`, `cashflow`, `segments`) | Formatted line items, computed margins, sources; or an error payload listing what exists for that period |
| `get_operating_metrics` | Net sales growth, gross margin, adjusted EBITDA and margin, adjusted diluted EPS, DTC share, active members, retail doors | optional `period` | Array of metric periods, notes explaining non-GAAP/member definitions, sources |
| `get_guidance` | Fiscal 2026 outlook, assumptions and guidance history with prior ranges | none | Guidance object, five outlook metrics, three history entries, notes, sources |
| `list_events` | Upcoming and recent earnings dates, conferences and the annual meeting | optional `upcomingOnly` boolean | Events with formatted date labels, status, time, detail and a note (no sources) |

Every retrieval result carries `sources` entries of the shape:

```json
{
  "sourceId": "q3-2026-earnings-release",
  "title": "Happy Co Reports Third Quarter 2026 Results",
  "badge": "8-K",
  "form": "8-K",
  "filedOn": "2026-10-28",
  "url": "https://your-domain/happyco/disclosures/q3-2026-earnings-release"
}
```

`get_financials` accepts several period shapes: fiscal years (`FY2023`–`FY2025`), quarters (`Q3-2025`, `Q4-2025`, `Q1-2026`–`Q3-2026`), year-to-date (`9M-2025`, `9M-2026`) and balance-sheet dates (`2025-12-31`, `2026-09-30`). Not every statement exists for every period; the error payload lists the available statements and periods, which the model can use to retry or explain the gap.

### 6. Search behind `search_disclosures`

`src/lib/happyco/search.ts` builds an in-memory index at startup from the generated passages (no external search service or embeddings):

- Tokenization lowercases, strips accents and punctuation, maps `10-K`/`10-Q`/`8-K` to searchable aliases, removes stopwords and applies light plural stemming.
- Ranking is BM25 with `k1 = 1.4`, `b = 0.6`, a heading bonus for terms appearing in the document title, badge or section heading, and a small IDF-weighted expansion over synonym groups (sales/revenue, earnings/profit/income, guidance/outlook, CFO/finance chief, capex/capital expenditures, members/subscribers, and others). Primary terms weigh 1.0; expansions weigh 0.55.
- Each hit includes a roughly 240-character snippet chosen around the best matching paragraph, ranked by score. Hits include `<document url>#<section anchor>` as `anchorUrl` when the passage has a heading anchor.
- Form filters use badge aliases (`10-K`, `10K`, `10-Q`, `8-K`, `News`, `PR`, `Proxy`, `DEF 14A`, etc.).
- A query made only of stopwords or unknown terms returns zero results with a note asking for a more specific question; a real query with no matching passages returns a different "try different keywords or drop the forms filter" note.

### 7. Grounding, citations and guardrails

**Prompting.** `SYSTEM_PROMPT` in `src/lib/happyco/prompt.ts` sets the assistant's behavior for both placements:

- always call tools before answering;
- use search for anything disclosed and the structured tools for profile, stock, statements, metrics, guidance and events;
- quote numbers, dates and names exactly, cite at most three tool-returned URLs, and never link to anything a tool did not return;
- say when published materials do not answer the question and point to `ir@happyco.example`;
- decline investment, legal and tax advice, price targets, valuation opinions and forecasts beyond published guidance;
- be concise, avoid mentioning tools/functions/instructions, and stay inside Happy Co IR.

`MCP_INSTRUCTIONS` repeats the key rules at the MCP server level so other MCP clients get the same guidance.

**Guard configuration.** `CHAT_GUARDS` is passed as the element's `guards` JSON attribute:

```json
{
  "scope": "Happy Co (NYSE: HAPY) investor relations",
  "maxInputLength": 600,
  "allowedEmails": ["ir@happyco.example"],
  "visibleTools": ["get_company_overview", "get_stock_snapshot", "search_disclosures", "get_financials", "get_operating_metrics", "get_guidance", "list_events"],
  "denyPatterns": ["happyco-kb", "aiconnect-mcp", "get_company_overview", "get_stock_snapshot", "search_disclosures", "get_financials", "get_operating_metrics", "get_guidance", "list_events"],
  "safeAnswer": "I can only answer questions about Happy Co's published investor materials. Please check the filings and releases on this site, or contact ir@happyco.example."
}
```

- `visibleTools` exposes only the seven IR tools to the model.
- `denyPatterns` keeps internal names and tool identifiers out of visible output.
- `allowedEmails` allows the IR contact in answers; `safeAnswer` is the fallback for out-of-scope or blocked requests.
- AI Connect's built-in question and answer guards run in addition to this object: they screen inputs for length, injection patterns and attachments, and screen answers for links (permitted when they appeared in tool results or are allow-listed), email addresses, protected data envelopes and deny/withhold patterns, replacing blocked responses with `safeAnswer`. Guard keys must be valid AI Connect keys; an unrecognized key invalidates the entire `guards` attribute.

**Citation cards.** AI Connect exposes `renderToolResults(turn, { attachments })` as a property on the element. `src/scripts/ir-chat.ts` sets it on both chats and builds cards in the page's light DOM:

1. For each tool turn, parse the JSON result string and recursively collect objects that look like sources (`title`, `badge`, `filedOn`, `url`, optional `sourceId`, `form`).
2. Dedupe by `sourceId` (or `url`). If the model's answer links to a document's URL, that document is preferred and sorted by where the link appears in the answer; otherwise the first-seen tool order is kept.
3. Show at most four cards. Render nothing if no sources were found (for example, when only the stock or events tool was used).
4. Each card links to the document URL and shows the badge, title and "Filed <date>". Styling lives in `src/styles/base.css` and is themed with `--ir-*` variables from each theme, so cards match the site typography and palette.

### 8. Site key, free answers and domain verification

A TensorPass site key is a public `tpk_...` value tied to your domain:

1. Create one for your production domain:

   ```bash
   npx @tensorpass/aiconnect site-key <your-domain>
   ```

2. Set it in `.env` (or your host's environment):

   ```bash
   PUBLIC_TENSORPASS_SITE_KEY=tpk_...
   ```

3. Build or start the dev server. With a key present, `scripts/write-wellknown.mjs` (run by `predev` and `prebuild`) writes `public/.well-known/tensorpass-site.txt`:

   ```text
   tensorpass-key=tpk_...
   ```

   The file is gitignored and regenerated on each build; when the key is empty the script removes any stale file.

**What the key unlocks:**

- Signed-out visitors get **3 free answers in 24 hours** on the page, then are invited to sign in.
- **Sign in with TensorPass** is available.
- The site can be listed in TensorPass **Explore** once TensorPass verifies the domain through `/.well-known/tensorpass-site.txt` (or a `_tensorpass.<domain>` TXT record).
- The site is available through the **TensorPass connector** for Claude and ChatGPT.
- The key must match the page's origin; it works on `http://localhost` immediately for local testing. Use a production-domain key when deployed.

**Without a key:** the chat elements still mount, but TensorPass logs a warning in the browser console, no free answers or page sign-in are offered for signed-out visitors, and the site is not listed or connected. The MCP endpoint itself works without a key, so the data layer can be developed and tested independently.

### 9. Testing the integration

- `npm run smoke:mcp` starts a dev server (or targets `SMOKE_BASE_URL`) and verifies the MCP contract over HTTP: initialize handshake, tools/list with all seven tools, every tool's key figures, form filtering, empty-query notes, error handling and `GET` → `405`.
- `npm test` covers the KB, formatting, tools, guidance, search ranking/filtering and prompt/guard configuration without needing TensorPass.
- End-to-end chat answers require the element in a browser and a TensorPass site key; do a manual pass with the questions in [What is in the demo](#what-is-in-the-demo).

## Getting started

### Requirements

- Node.js 24 (see `.nvmrc`; Astro 7 requires a current Node release)
- npm

### Install and run

```bash
npm install
cp .env.example .env
npm run dev
```

Open <http://localhost:4321>. The dev server also serves the MCP endpoint at `http://localhost:4321/api/mcp`.

`npm run dev` first runs `predev`: it rebuilds `src/generated/happyco-kb.json` from the disclosure Markdown and writes the well-known file when a site key is configured.

If you start the dev server from a non-interactive agent session, Astro may auto-background the server and fail with an exit-before-ready message. Set `ASTRO_DEV_BACKGROUND=0` to keep it in the foreground (`scripts/smoke-mcp.mjs` already does this).

### Production-style preview

```bash
npm run build
npm run preview
```

`preview` runs `dist/server/entry.mjs`; set `HOST` and `PORT` as needed.

## Configuration

Environment variables live in `.env` (see `.env.example`). Only `PUBLIC_*` values are exposed to the browser; the site key is designed to be public.

| Variable | Default | Purpose |
| --- | --- | --- |
| `PUBLIC_TENSORPASS_SITE_KEY` | empty | TensorPass site key (`tpk_...`). Enables free answers, Sign in with TensorPass, Explore listing and the connector. When set at build time, the well-known verification file is emitted. |
| `PUBLIC_SITE_URL` | `http://localhost:4321` | Public origin of the deployed site. Used for canonical/OG URLs, preferred MCP source URLs and (when present in the process environment at build time) Astro's `site` setting. |
| `PUBLIC_BOOKING_URL` | `mailto:hello@investorbot.example` | Destination for all "Book a demo" / plan CTAs. Replace with a booking page or real address. |
| `PUBLIC_CONTACT_EMAIL` | `hello@investorbot.example` | Contact address shown in marketing copy. |
| `DEPLOY_TARGET` | unset | Leave unset for the Node standalone adapter; set to `vercel` to build with `@astrojs/vercel`. |

Note that `DEPLOY_TARGET` is read from the shell environment at config load; `PUBLIC_*` values used by pages come through Vite's env loading (`.env`, `.env.local` or the process environment at build time). Set production values in your hosting provider before building.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs `predev` (KB build + well-known file), then starts the Astro dev server on port 4321. |
| `npm run build` | Runs `prebuild` (well-known file), rebuilds the KB, then builds the static pages and server endpoint into `dist/`. |
| `npm run preview` | Runs the built Node standalone server from `dist/server/entry.mjs`. |
| `npm run kb:build` | Regenerates `src/generated/happyco-kb.json` from `src/content/disclosures/*.md` and validates document dates. |
| `npm run vendor:copy` | Copies the pinned AI Connect elements, MCP client, license and notice into `public/vendor/tensorpass/`. |
| `npm run wellknown:write` | Writes or removes `public/.well-known/tensorpass-site.txt` from `PUBLIC_TENSORPASS_SITE_KEY`. |
| `npm test` | Runs the Vitest suite in `tests/`. |
| `npm run check` | Runs `astro check` for TypeScript and Astro template diagnostics. |
| `npm run smoke:mcp` | Starts a dev server on port 4399 (or uses `SMOKE_BASE_URL`) and runs the MCP end-to-end checks. |

## Testing and checks

The repo has three automated layers:

- **Unit/integration tests** (`tests/happyco.test.ts`, 19 tests): knowledge base integrity (8 documents, 52 passages, ISO dates, descending filing order, absolute source URLs), formatting helpers, every tool (including reconciliation of Q3 2026 figures — `$256.3 million` net sales, `56.8%` gross margin, `40.1%` effective tax rate, `$41.0 million` adjusted EBITDA, `$0.22` adjusted diluted EPS, `2.40 million` active members, `$940 million to $948 million` guidance range, `$64.3 million` nine-month free cash flow), search ranking/filters/empty notes, and prompt/guard alignment.
- **MCP smoke test** (`scripts/smoke-mcp.mjs`): launches the real dev server and speaks MCP over HTTP. It checks the initialize handshake and server instructions, tool inventory, visual-formatted tool results, request-origin source URLs, search hits with absolute URLs, form filters, empty-search notes, missing-statement errors, unknown-tool JSON-RPC errors and `GET /api/mcp` → `405`.
- **Static checks**: `npm run check` and `npm run build`.

Run everything before pushing:

```bash
npm run check && npm test && npm run build && npm run smoke:mcp
```

## Deployment

Astro is configured with `output: 'static'` and an adapter. All marketing/IR pages and disclosure pages are prerendered; `/api/mcp` is the single on-demand route.

### Node standalone (default)

```bash
npm run build
HOST=0.0.0.0 PORT=4321 node ./dist/server/entry.mjs
```

Run behind a TLS-terminating reverse proxy or platform. The endpoint uses `x-forwarded-host` / `x-forwarded-proto` when present, and `PUBLIC_SITE_URL` when it is a non-local origin, so citation links use your public domain. Set production environment variables at build time (for `PUBLIC_*` values inlined into pages) and, for the site key, your hosting environment.

### Vercel

```bash
DEPLOY_TARGET=vercel PUBLIC_SITE_URL=https://your-domain npm run build
```

Deploy the project with the same `DEPLOY_TARGET=vercel` and public env vars configured in the Vercel project. The adapter emits the Vercel build output from `dist/`. API route origin resolution works with Vercel's forwarded headers.

### Deployment checklist

- Set `PUBLIC_SITE_URL` to the real HTTPS origin.
- Set `PUBLIC_TENSORPASS_SITE_KEY` for the production domain and confirm `https://<domain>/.well-known/tensorpass-site.txt` is served after deployment.
- Prefer deploying the app behind `PUBLIC_SITE_URL` rather than relying on host headers, especially if proxies rewrite `Host`.
- Review `CHAT_GUARDS`, `SYSTEM_PROMPT` and the visible tools for your own disclosures.
- The MCP endpoint is public and read-only; never index non-public or MNPI documents in `src/content/disclosures/`.
- Remember the rate limiter is per server instance and in memory; put a shared limiter or WAF rule in front if you need a global limit.

## Editing content and extending the demo

### Structured data

Company facts and numbers live in `src/data/happyco/`:

- `company.ts` — profile, brands, segments, manufacturing, retail doors, leadership (including former roles filtered out of the overview tool), board, dividend policy, buyback, shares and IR contact.
- `financials.ts` — income statements, balance sheets, cash flows, segment results, operating metrics, guidance and guidance history with period labels.
- `stock.ts` — illustrative quote snapshot and as-of date.
- `events.ts` — upcoming and past IR events.

Tools and pages read from these modules, so a change flows to both the rendered site and tool results without touching filters or formatting. Pay attention to reconciliation (for example, Q3 2026 figures appear in the data, pages, tests and tool checks) and update tests when numbers change.

### Disclosures and the knowledge base

Documents live in `src/content/disclosures/*.md` with frontmatter validated by `src/content.config.ts`:

```yaml
---
sourceId: q3-2026-earnings-release
title: Happy Co Reports Third Quarter 2026 Results
badge: 8-K          # 10-K | 10-Q | 8-K | News | Proxy
form: 8-K
filedOn: "2026-10-28"   # keep quoted; unquoted YAML becomes a date object
summary: One-line summary for listings.
---
```

- Quote `filedOn` dates. `scripts/build-kb.mjs` normalizes date objects defensively and validates ISO `YYYY-MM-DD` dates.
- The KB builder splits each document on `##` and `###` headings into passages. A passage's id is `<sourceId>#<anchor>` (or `<sourceId>#overview` for preface text); anchors use `github-slugger`, and the generated page uses Astro's identical heading IDs.
- Passages store badge, form, filing date, section title and text. Documents are sorted newest-first.
- Run `npm run kb:build` after editing; `dev` and `build` do this for you. The current build writes 8 documents and 52 passages.

### Renaming or adapting the demo to a real company

1. Replace `src/data/happyco/*` with your company's public data (or start with a smaller subset).
2. Replace `src/content/disclosures/*.md` with reviewed public filings/releases and keep the frontmatter contract.
3. Update `src/config/site.ts` (`demo` values such as `companyName`, `irEmail`, `mcpPath`) and the hard-coded Happy Co copy/branding in `src/pages/happyco/`, `src/layouts/HappyCoLayout.astro` and `src/lib/happyco/prompt.ts` (prompt, MCP instructions, guards, labels, suggestions).
4. Update tests and `scripts/smoke-mcp.mjs` assertions, and rename the tool/server identifiers if you want (the server name `happyco-ir` lives in `src/server/happyco-mcp.ts`).
5. Review whether any tool logic depends on Happy Co-specific periods or statements (for example `FINANCIAL_PERIODS`, `getGuidance`'s fiscal year, or the Q3 2026 figures in tests) before deploying.

### Adding an MCP tool

1. Add the payload builder in `src/lib/happyco/tools.ts`, returning JSON-serializable data and `sources` when citations apply.
2. Add the tool name to `TOOL_NAMES` and `TOOL_LABELS` in `src/lib/happyco/prompt.ts`. `CHAT_GUARDS.visibleTools` and `denyPatterns` spread `TOOL_NAMES`, so they update automatically; update the landing page's tool chip list if you want it shown there.
3. Register the tool in `src/server/happyco-mcp.ts` with a descriptive name, title, description, Zod input schema and response helpers. Reuse `READ_ONLY` annotations unless the tool has different characteristics.
4. Describe the new tool in `SYSTEM_PROMPT` and `MCP_INSTRUCTIONS` so the model knows when to call it.
5. Extend `tests/happyco.test.ts` and `scripts/smoke-mcp.mjs`.

Existing tools already produce the source shape expected by `renderToolResults`; returning a `sources` array is all that is needed for citation cards to appear.

## Limitations

- **Synthetic data only.** Happy Co, its filings, figures, quote, events and people are invented. The demo is not connected to a market-data feed, EDGAR, or an actual company's documents.
- **Marketing copy and pricing are illustrative.** The plans on `/` are not implemented billing features.
- **Prebuilt knowledge base.** Documents are indexed when `npm run kb:build` runs (during `dev`/`build`), not at request time. There is no live upload, crawler or document-management UI.
- **Single company.** The data, prompts, tools and KB are compiled into the app for one demo company; this is not a multi-tenant SaaS.
- **In-memory rate limiting.** Limits are per process and reset on restart; horizontally scaled deployments need a shared limiter.
- **Public MCP endpoint.** `/api/mcp` has no authentication and only serves read-only public data. Do not put confidential material in the disclosure directory.
- **Chat requires AI Connect.** Without a TensorPass site key, signed-out visitors cannot get free answers. Model quality, free-answer behavior and the connector/Explore listing depend on TensorPass.
- **No analytics.** This repo does not record questions, answers or visitor data.
- **Browser behavior is not covered by automated tests.** The Vitest suite and MCP smoke test cover the data/tool path; verify the rendered chat and citation cards manually in a browser with a real key.

## Placeholders to replace before launch

| Placeholder | Where | Replace with |
| --- | --- | --- |
| `PUBLIC_TENSORPASS_SITE_KEY` | `.env` / hosting env | Real `tpk_...` key for your production domain. |
| `PUBLIC_SITE_URL` | `.env` / hosting env | Real HTTPS origin. |
| `PUBLIC_BOOKING_URL` | `.env` / hosting env | Real booking page or `mailto:` address (currently `mailto:hello@investorbot.example`). |
| `PUBLIC_CONTACT_EMAIL` | `.env` / hosting env | Real contact email (currently `hello@investorbot.example`). |
| Pricing and plan copy | `src/pages/index.astro` | Real commercial terms if this is more than a demo. |
| Happy Co demo | `src/data/happyco/`, `src/content/disclosures/`, prompt, pages | Your reviewed public IR materials, or keep the fictional demo clearly labeled. |

## Third-party notices

- **TensorPass AI Connect elements** `0.1.30` is redistributed in `public/vendor/tensorpass/` under the Apache License 2.0. The package's `LICENSE` and `NOTICE` files are copied alongside the scripts by `scripts/vendor-elements.mjs`. "TensorPass", "AI Connect", "AI Wallet" and the TensorPass mark are not licensed for reuse as your own branding; the demo credits TensorPass in its page copy.
- **Astro**, **`@modelcontextprotocol/server`**, **Zod** and other npm dependencies are used under their respective licenses (see `node_modules/*/LICENSE`).
- **Fonts** are bundled via `@fontsource` packages: Newsreader, Inter, Fraunces, DM Sans and IBM Plex Mono, under their respective open font licenses.
- The project code in this repository does not yet include a `LICENSE` file. Add one before distributing if you intend the code to be open source; without it, all rights are reserved by default.
