type ToolTurn = {
  answer?: string;
  tools?: Array<{
    call?: { id?: string; name?: string; arguments?: unknown };
    result?: string | null;
  }>;
};

type SourceLike = {
  sourceId?: string;
  title: string;
  badge: string;
  form?: string;
  filedOn: string;
  url: string;
};

const DATE_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

function filedOn(date: string): string {
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(parsed.getTime()) ? date : DATE_FORMAT.format(parsed);
}

function isSourceLike(value: unknown): value is SourceLike {
  if (!value || typeof value !== 'object') return false;
  const obj = value as Record<string, unknown>;
  return (
    typeof obj.url === 'string' &&
    typeof obj.title === 'string' &&
    typeof obj.badge === 'string' &&
    typeof obj.filedOn === 'string'
  );
}

function collectSources(value: unknown, out: SourceLike[]): SourceLike[] {
  if (Array.isArray(value)) {
    for (const item of value) collectSources(item, out);
    return out;
  }
  if (!value || typeof value !== 'object') return out;
  if (isSourceLike(value)) {
    out.push({
      sourceId: typeof value.sourceId === 'string' ? value.sourceId : undefined,
      title: value.title,
      badge: value.badge,
      form: typeof value.form === 'string' ? value.form : undefined,
      filedOn: value.filedOn,
      url: value.url,
    });
    return out;
  }
  for (const nested of Object.values(value as Record<string, unknown>)) {
    collectSources(nested, out);
  }
  return out;
}

function pickSources(turn: ToolTurn): SourceLike[] {
  const answer = typeof turn.answer === 'string' ? turn.answer : '';
  const found: Array<{ source: SourceLike; linkedAt: number; order: number }> = [];
  let order = 0;

  for (const tool of turn.tools ?? []) {
    if (typeof tool.result !== 'string' || !tool.result.trim()) continue;
    let parsed: unknown;
    try {
      parsed = JSON.parse(tool.result);
    } catch {
      continue;
    }
    for (const source of collectSources(parsed, [])) {
      found.push({ source, linkedAt: answer.indexOf(source.url), order });
      order += 1;
    }
  }

  const byDocument = new Map<string, { source: SourceLike; linkedAt: number; order: number }>();
  for (const entry of found) {
    const key = entry.source.sourceId ?? entry.source.url;
    const existing = byDocument.get(key);
    if (!existing) {
      byDocument.set(key, entry);
      continue;
    }
    const entryLinked = entry.linkedAt >= 0;
    const existingLinked = existing.linkedAt >= 0;
    if (entryLinked && (!existingLinked || entry.linkedAt < existing.linkedAt)) {
      byDocument.set(key, entry);
    }
  }

  const all = [...byDocument.values()];
  const linked = all
    .filter((entry) => entry.linkedAt >= 0)
    .sort((a, b) => a.linkedAt - b.linkedAt || a.order - b.order);
  const picked = linked.length > 0 ? linked : all.sort((a, b) => a.order - b.order);
  return picked.slice(0, 4).map((entry) => entry.source);
}

function svgArrow(): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'ir-cite-arrow');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('fill', 'none');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', 'M4.5 11.5 11.5 4.5M5.75 4.5h5.75v5.75');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.5');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  svg.append(path);
  return svg;
}

function buildCitations(sources: SourceLike[]): HTMLElement {
  const section = document.createElement('section');
  section.className = 'ir-cites';
  section.setAttribute('aria-label', 'Sources cited in this answer');

  const label = document.createElement('p');
  label.className = 'ir-cites-label';
  label.textContent = sources.length === 1 ? 'Source' : 'Sources';

  const list = document.createElement('ul');
  for (const source of sources) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = source.url;
    link.dataset.badge = source.badge;

    const badge = document.createElement('span');
    badge.className = 'ir-cite-badge';
    badge.textContent = source.badge;

    const body = document.createElement('span');
    body.className = 'ir-cite-body';

    const title = document.createElement('span');
    title.className = 'ir-cite-title';
    title.textContent = source.title;

    const meta = document.createElement('span');
    meta.className = 'ir-cite-meta';
    meta.textContent = `Filed ${filedOn(source.filedOn)}`;

    body.append(title, meta);
    link.append(badge, body, svgArrow());
    item.append(link);
    list.append(item);
  }

  section.append(label, list);
  return section;
}

function renderToolResults(turn: ToolTurn): HTMLElement | null {
  const sources = pickSources(turn ?? {});
  if (sources.length === 0) return null;
  return buildCitations(sources);
}

type ChatElement = HTMLElement & {
  show?: () => void;
  hide?: () => void;
  open?: boolean;
  renderToolResults?: (turn: ToolTurn, meta?: { attachments?: unknown }) => Node | null;
};

const enhanced = new WeakSet<Element>();

function enhanceChat(chat: ChatElement): void {
  if (enhanced.has(chat)) return;
  enhanced.add(chat);
  chat.renderToolResults = (turn) => renderToolResults(turn);
}

function targetFor(button: HTMLElement): ChatElement | null {
  const selector = button.dataset.irChatTarget || '#ir-chat';
  return document.querySelector<ChatElement>(selector);
}

function openChat(chat: ChatElement): void {
  if (typeof chat.show === 'function') {
    chat.show();
    return;
  }
  chat.setAttribute('open', '');
}

function closeChat(chat: ChatElement): void {
  if (typeof chat.hide === 'function') {
    chat.hide();
    return;
  }
  chat.removeAttribute('open');
}

function isOpen(chat: ChatElement): boolean {
  if (typeof chat.open === 'boolean') return chat.open;
  return chat.hasAttribute('open');
}

function syncOpeners(open: boolean): void {
  document.documentElement.classList.toggle('ir-chat-open', open);
  document.querySelectorAll<HTMLElement>('[data-ir-chat-open]').forEach((button) => {
    button.setAttribute('aria-expanded', String(open));
  });
}

let initialized = false;

export function initIrChat(): void {
  if (initialized) return;
  initialized = true;

  const start = (): void => {
    document.querySelectorAll<ChatElement>('aiconnect-chat').forEach(enhanceChat);

    document.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest<HTMLElement>('[data-ir-chat-open]');
      if (!button) return;
      const chat = targetFor(button);
      if (!chat) return;
      event.preventDefault();
      if (isOpen(chat)) closeChat(chat);
      else openChat(chat);
    });

    document.addEventListener('aiconnect-toggle', (event) => {
      const detail = (event as CustomEvent<{ open?: boolean; restored?: boolean }>).detail;
      const chat = event.target;
      const open = detail?.open ?? (chat instanceof Element && chat.hasAttribute('open'));
      syncOpeners(Boolean(open));
    });

    for (const chat of document.querySelectorAll<ChatElement>('aiconnect-chat')) {
      if (isOpen(chat)) syncOpeners(true);
    }
  };

  if (typeof customElements !== 'undefined') {
    if (customElements.get('aiconnect-chat')) start();
    else void customElements.whenDefined('aiconnect-chat').then(start);
  }
}
