import { documentUrl, getDocument, passages } from './kb';
import { round2 } from './format';
import type { DisclosureBadge, KbPassage, SourceRef } from './types';

const STOPWORDS = new Set(
  `a about after again all also am an and any are as at be because been before being both but by can cannot could did do does doing done down during each few for from further had has have having he her here hers him his how i if in into is it its itself just me more most my no nor not of off on once only or other our out over own same she should so some such than that the their theirs them then there these they this those through to too under until very was we were what when where which while who whom why will with would you your yours please tell give show provide explain describe discuss list know want need does do`.split(
    /\s+/,
  ),
);

const WORD_RE = /[a-z0-9]+(?:\.[0-9]+)*/g;
const K1 = 1.4;
const B = 0.6;
const SNIPPET_LENGTH = 240;

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/\b10-k\b/g, ' formtenk ')
    .replace(/\b10-q\b/g, ' formtenq ')
    .replace(/\b8-k\b/g, ' formeightk ')
    .replace(/[’']/g, '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '');
}

function rawTokens(text: string): string[] {
  return normalizeText(text).match(WORD_RE) ?? [];
}

function isContentToken(token: string): boolean {
  return token.length >= 2 && !STOPWORDS.has(token);
}

function stem(token: string): string {
  let t = token;
  if (t.length > 4 && t.endsWith('ies')) return `${t.slice(0, -3)}y`;
  if (t.length > 4 && /(?:xes|ches|shes|zes)$/.test(t)) t = t.slice(0, -2);
  else if (t.length > 3 && t.endsWith('s') && !t.endsWith('ss')) t = t.slice(0, -1);
  return t;
}

function contentStems(text: string): string[] {
  return rawTokens(text)
    .filter(isContentToken)
    .map(stem);
}

const SYNONYM_GROUPS: string[][] = [
  ['sales', 'revenue', 'revenues', 'turnover', 'topline'],
  ['earnings', 'profit', 'profits', 'income', 'net income'],
  ['eps', 'earnings per share', 'diluted earnings per share'],
  ['guidance', 'outlook', 'forecast', 'forecasts'],
  ['buyback', 'buybacks', 'repurchase', 'repurchases', 'repurchase program'],
  ['cfo', 'chief financial officer', 'finance chief'],
  ['ceo', 'chief executive officer'],
  ['capex', 'capital expenditures', 'capital expenditure', 'capital spending'],
  ['headcount', 'employees', 'employee', 'workforce'],
  ['members', 'member', 'active members', 'subscribers', 'subscriber', 'subscription', 'subscriptions'],
  ['dividend', 'dividends', 'payout', 'payouts'],
  ['debt', 'borrowings'],
  ['margin', 'margins', 'profitability', 'gross margin', 'gross margins'],
  ['doors', 'retail doors', 'stores'],
  ['cash', 'liquidity', 'cash and cash equivalents'],
  ['risk', 'risks', 'risk factors'],
  ['board', 'directors', 'director', 'board of directors'],
  ['compensation', 'pay', 'executive compensation', 'remuneration'],
  ['litigation', 'lawsuit', 'lawsuits', 'legal proceedings', 'legal'],
  ['acquisition', 'acquisitions', 'acquire', 'merger', 'mergers'],
  ['manufacturing', 'factories', 'factory', 'plants', 'facilities', 'manufacture'],
  ['launch', 'launched', 'launches', 'introduce', 'introduced'],
  ['q1', 'first quarter'],
  ['q2', 'second quarter'],
  ['q3', 'third quarter'],
  ['q4', 'fourth quarter'],
  ['fy', 'fiscal year', 'full year', 'annual'],
  ['fy2023', 'fiscal 2023', 'fiscal year 2023'],
  ['fy2024', 'fiscal 2024', 'fiscal year 2024'],
  ['fy2025', 'fiscal 2025', 'fiscal year 2025'],
  ['fy2026', 'fiscal 2026', 'fiscal year 2026'],
  ['dtc', 'direct-to-consumer', 'direct to consumer', 'direct-to-consumers'],
  ['10k', 'tenk', 'formtenk'],
  ['10q', 'tenq', 'formtenq'],
  ['8k', 'eightk', 'formeightk'],
  ['shares', 'share', 'stock', 'equity', 'shares outstanding'],
];

const synonyms = new Map<string, Set<string>>();

for (const group of SYNONYM_GROUPS) {
  const memberTokens = group.map((member) => new Set(contentStems(member)));
  memberTokens.forEach((tokens, index) => {
    const others = new Set<string>();
    memberTokens.forEach((other, otherIndex) => {
      if (otherIndex !== index) other.forEach((token) => others.add(token));
    });
    for (const token of tokens) {
      const existing = synonyms.get(token) ?? new Set<string>();
      others.forEach((other) => existing.add(other));
      synonyms.set(token, existing);
    }
  });
}

type IndexedPassage = {
  passage: KbPassage;
  tf: Map<string, number>;
  headingTf: Map<string, number>;
  length: number;
};

const index: IndexedPassage[] = passages.map((passage) => {
  const tf = new Map<string, number>();
  const headingTf = new Map<string, number>();
  const meta = `${passage.title} ${passage.badge} ${passage.form} ${passage.section}`;
  const tokens = contentStems(`${meta} ${passage.text}`);
  for (const token of tokens) tf.set(token, (tf.get(token) ?? 0) + 1);
  for (const token of contentStems(`${passage.title} ${passage.badge} ${passage.section}`)) {
    headingTf.set(token, (headingTf.get(token) ?? 0) + 1);
  }
  return { passage, tf, headingTf, length: tokens.length };
});

const documentFrequency = new Map<string, number>();
for (const entry of index) {
  for (const term of entry.tf.keys()) {
    documentFrequency.set(term, (documentFrequency.get(term) ?? 0) + 1);
  }
}

const averageLength = index.reduce((sum, entry) => sum + entry.length, 0) / Math.max(index.length, 1);

function inverseDocumentFrequency(df: number): number {
  return Math.log(1 + (index.length - df + 0.5) / (df + 0.5));
}

const BADGE_ALIASES: Record<string, DisclosureBadge> = {
  '10-K': '10-K',
  '10K': '10-K',
  '10-Q': '10-Q',
  '10Q': '10-Q',
  '8-K': '8-K',
  '8K': '8-K',
  NEWS: 'News',
  'PRESS RELEASE': 'News',
  PROXY: 'Proxy',
  'DEF 14A': 'Proxy',
};

export function normalizeBadge(value: string): DisclosureBadge | null {
  return BADGE_ALIASES[value.trim().toUpperCase()] ?? null;
}

export type DisclosureSearchOptions = {
  forms?: string[];
  limit?: number;
};

export type DisclosureSearchHit = SourceRef & {
  section: string;
  snippet: string;
  score: number;
  anchorUrl?: string;
};

export type DisclosureSearchResponse = {
  query: string;
  count: number;
  results: DisclosureSearchHit[];
  note?: string;
};

function clampLimit(limit: number | undefined): number {
  if (limit === undefined || !Number.isFinite(limit)) return 5;
  return Math.min(8, Math.max(1, Math.trunc(limit)));
}

function makeSnippet(text: string, primary: Set<string>, expanded: Set<string>): string {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  if (paragraphs.length === 0) return '';

  const countHits = (paragraph: string, terms: Set<string>): number => {
    let hits = 0;
    for (const match of normalizeText(paragraph).match(WORD_RE) ?? []) {
      if (terms.has(stem(match))) hits += 1;
    }
    return hits;
  };

  let best = paragraphs[0];
  let bestHits = -1;
  for (const paragraph of paragraphs) {
    const hits = countHits(paragraph, primary);
    if (hits > bestHits) {
      bestHits = hits;
      best = paragraph;
    }
  }
  if (bestHits <= 0) {
    bestHits = -1;
    for (const paragraph of paragraphs) {
      const hits = countHits(paragraph, expanded);
      if (hits > bestHits) {
        bestHits = hits;
        best = paragraph;
      }
    }
  }

  if (best.length <= SNIPPET_LENGTH) return best;

  const lower = best.toLowerCase();
  let anchorIndex = -1;
  for (const match of lower.matchAll(/[a-z0-9]+/g)) {
    const token = stem(match[0]);
    if (primary.has(token) || expanded.has(token)) {
      anchorIndex = match.index ?? 0;
      break;
    }
  }

  let start = Math.max(0, (anchorIndex >= 0 ? anchorIndex : 0) - 70);
  let end = Math.min(best.length, start + SNIPPET_LENGTH);
  if (start > 0) {
    const space = best.indexOf(' ', start);
    if (space !== -1 && space < anchorIndex) start = space + 1;
  }
  if (end < best.length) {
    const space = best.lastIndexOf(' ', end);
    if (space > start) end = space;
  }
  const snippet = best.slice(start, end).trim();
  return `${start > 0 ? '…' : ''}${snippet}${end < best.length ? '…' : ''}`;
}

export function searchDisclosures(
  query: string,
  options: DisclosureSearchOptions & { origin: string },
): DisclosureSearchResponse {
  const { origin, forms, limit } = options;
  const contentTokens = rawTokens(query)
    .filter(isContentToken)
    .map(stem);
  const primary = new Set(contentTokens);
  const weights = new Map<string, number>();

  const addWeight = (term: string, weight: number) => {
    if (documentFrequency.has(term)) weights.set(term, Math.max(weights.get(term) ?? 0, weight));
  };

  for (const term of primary) {
    addWeight(term, 1);
    for (const expansion of synonyms.get(term) ?? []) addWeight(expansion, 0.55);
  }
  const expanded = new Set(weights.keys());

  const badges = forms && forms.length > 0
    ? new Set(forms.map(normalizeBadge).filter((badge): badge is DisclosureBadge => badge !== null))
    : null;

  const maxResults = clampLimit(limit);
  if (weights.size === 0) {
    return { query, count: 0, results: [], note: 'The query contained no searchable keywords. Ask a more specific question.' };
  }

  const scored: { entry: IndexedPassage; score: number }[] = [];
  for (const entry of index) {
    if (badges && !badges.has(entry.passage.badge)) continue;
    let score = 0;
    for (const [term, weight] of weights) {
      const df = documentFrequency.get(term) ?? 0;
      if (df === 0) continue;
      const idf = inverseDocumentFrequency(df);
      const tf = entry.tf.get(term) ?? 0;
      if (tf > 0) {
        const norm = tf * (K1 + 1) / (tf + K1 * (1 - B + B * entry.length / averageLength));
        score += weight * idf * norm;
      }
      const headingTf = entry.headingTf.get(term) ?? 0;
      if (headingTf > 0) score += weight * idf * 0.9 * Math.min(headingTf, 2);
    }
    if (score > 0) scored.push({ entry, score });
  }

  scored.sort((a, b) => b.score - a.score);
  const results: DisclosureSearchHit[] = scored.slice(0, maxResults).map(({ entry, score }) => {
    const passage = entry.passage;
    const doc = getDocument(passage.sourceId);
    const url = documentUrl(origin, doc);
    const hit: DisclosureSearchHit = {
      sourceId: passage.sourceId,
      title: passage.title,
      badge: passage.badge,
      form: passage.form,
      filedOn: passage.filedOn,
      section: passage.section,
      snippet: makeSnippet(passage.text, primary, expanded),
      score: round2(score),
      url,
    };
    if (passage.anchor) hit.anchorUrl = `${url}#${passage.anchor}`;
    return hit;
  });

  const response: DisclosureSearchResponse = { query, count: results.length, results };
  if (results.length === 0) {
    response.note = 'No passages matched. Try different keywords or drop the forms filter.';
  }
  return response;
}
