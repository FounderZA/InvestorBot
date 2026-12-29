import { copyFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = join(root, 'node_modules', '@tensorpass', 'aiconnect-elements');
const target = join(root, 'public', 'vendor', 'tensorpass');

const FILES = [
  ['dist/aiconnect-elements.js', 'aiconnect-elements.js'],
  ['dist/aiconnect-mcp.js', 'aiconnect-mcp.js'],
  ['LICENSE', 'LICENSE'],
  ['NOTICE', 'NOTICE'],
];

mkdirSync(target, { recursive: true });

for (const [source, file] of FILES) {
  const from = join(pkg, source);
  if (!existsSync(from)) {
    console.error(`Missing ${from}. Run "npm install" first.`);
    process.exit(1);
  }
  copyFileSync(from, join(target, file));
  console.log(`copied ${file} -> public/vendor/tensorpass/${file}`);
}
