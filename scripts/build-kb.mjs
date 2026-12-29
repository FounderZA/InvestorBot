import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import GithubSlugger from 'github-slugger';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = join(root, 'src', 'content', 'disclosures');
const outFile = join(root, 'src', 'generated', 'happyco-kb.json');

function markdownToText(markdown) {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/^\s{0,3}[-*]\s+/gm, '')
    .replace(/^\s{0,3}>\s?/gm, '')
    .replace(/[ \t]+/g, ' ')
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.replace(/\s*\n\s*/g, ' ').trim())
    .filter(Boolean)
    .join('\n\n');
}

function splitSections(body) {
  const lines = body.split(/\r?\n/);
  const slugger = new GithubSlugger();
  const sections = [];
  let current = { heading: null, level: 0, anchor: '', lines: [] };

  const flush = () => {
    const text = markdownToText(current.lines.join('\n'));
    if (text) sections.push({ ...current, text });
  };

  for (const line of lines) {
    const match = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (match) {
      flush();
      const heading = match[2].replace(/[*`_]/g, '').trim();
      current = { heading, level: match[1].length, anchor: slugger.slug(heading), lines: [] };
    } else {
      current.lines.push(line);
    }
  }
  flush();
  return sections;
}

const files = readdirSync(sourceDir)
  .filter((name) => name.endsWith('.md'))
  .sort();

const documents = [];
const passages = [];

for (const file of files) {
  const raw = readFileSync(join(sourceDir, file), 'utf8');
  const { data, content } = matter(raw);
  const sourceId = data.sourceId ?? file.replace(/\.md$/, '');
  const path = `/happyco/disclosures/${sourceId}`;

  if (!data.title || !data.badge || !data.form || !data.filedOn) {
    throw new Error(`Missing required frontmatter in ${file}`);
  }

  const filedOn =
    data.filedOn instanceof Date ? data.filedOn.toISOString().slice(0, 10) : String(data.filedOn);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(filedOn)) {
    throw new Error(`filedOn in ${file} must be an ISO date (YYYY-MM-DD), got ${filedOn}`);
  }

  const sections = splitSections(content);
  const meta = {
    sourceId,
    title: data.title,
    badge: data.badge,
    form: data.form,
    filedOn,
    urlPath: path,
  };

  documents.push({
    ...meta,
    summary: data.summary ?? '',
    sections: sections.map((section) => ({
      anchor: section.anchor,
      heading: section.heading ?? data.title,
      level: section.level,
    })),
  });

  sections.forEach((section, index) => {
    passages.push({
      id: `${sourceId}#${section.anchor || 'overview'}`,
      ...meta,
      section: section.heading ?? data.title,
      anchor: section.anchor,
      order: index,
      text: section.text,
    });
  });
}

documents.sort((a, b) => {
  if (a.filedOn !== b.filedOn) return a.filedOn < b.filedOn ? 1 : -1;
  return a.sourceId.localeCompare(b.sourceId);
});

const docOrder = new Map(documents.map((doc, index) => [doc.sourceId, index]));
passages.sort((a, b) => {
  const byDoc = docOrder.get(a.sourceId) - docOrder.get(b.sourceId);
  return byDoc !== 0 ? byDoc : a.order - b.order;
});

const kb = {
  generatedAt: new Date().toISOString(),
  company: 'Happy Co',
  documents,
  passages: passages.map(({ order, ...passage }) => passage),
};

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, `${JSON.stringify(kb, null, 2)}\n`);

const sectionCount = passages.length;
console.log(`kb: wrote ${documents.length} documents and ${sectionCount} passages to src/generated/happyco-kb.json`);
