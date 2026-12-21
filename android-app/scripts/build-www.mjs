// Copy the static site into www for the Capacitor WebView.
// Leaves the repo root (the Vercel deployment) untouched.
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const appRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = join(appRoot, '..');
const www = join(appRoot, 'www');

const SKIP_DIRS = new Set(['.git', 'node_modules', 'android-app', 'api']);
const SKIP_FILES = new Set([
  '.gitignore',
  'vercel.json',
  'package.json',
  'package-lock.json',
  'README.md',
]);

function copyTree(src, dest, atRoot) {
  mkdirSync(dest, { recursive: true });
  for (const name of readdirSync(src)) {
    if (name.startsWith('.')) continue;
    if (atRoot && (SKIP_DIRS.has(name) || SKIP_FILES.has(name))) continue;
    const from = join(src, name);
    const to = join(dest, name);
    if (statSync(from).isDirectory()) copyTree(from, to, false);
    else cpSync(from, to);
  }
}

rmSync(www, { recursive: true, force: true });
copyTree(repoRoot, www, true);
cpSync(join(appRoot, 'shell', 'native-shell.js'), join(www, 'native-shell.js'));

const tag = '<script src="native-shell.js"></script>';
for (const page of ['index.html', 'pantry.html', 'privacypolicy.html']) {
  const path = join(www, page);
  const html = readFileSync(path, 'utf8');
  if (!html.includes('native-shell.js')) {
    if (!/<\/body>/i.test(html)) throw new Error(page + ' has no </body>');
    writeFileSync(path, html.replace(/<\/body>/i, tag + '</body>'));
  }
}

console.log('Copied static site to android-app/www');
