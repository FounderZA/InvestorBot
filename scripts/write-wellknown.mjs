import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function loadEnvFile(name) {
  const file = resolve(root, name);
  if (!existsSync(file)) return;
  for (const rawLine of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const match = /^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line);
    if (!match) continue;
    const [, key, rawValue] = match;
    if (process.env[key] !== undefined) continue;
    let value = rawValue.trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

loadEnvFile('.env');
loadEnvFile('.env.local');

const key = (process.env.PUBLIC_TENSORPASS_SITE_KEY || '').trim();
const target = resolve(root, 'public/.well-known/tensorpass-site.txt');

if (key) {
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, `tensorpass-key=${key}\n`, 'utf8');
  console.log('wellknown: wrote public/.well-known/tensorpass-site.txt');
} else {
  if (existsSync(target)) rmSync(target);
  console.log('wellknown: PUBLIC_TENSORPASS_SITE_KEY is empty, skipped public/.well-known/tensorpass-site.txt');
}
