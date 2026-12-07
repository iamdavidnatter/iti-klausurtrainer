import { readFile, writeFile } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
const html = await readFile(new URL('index.html', dist), 'utf8');
const script = html.match(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/);
const link = html.match(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/);
if (!script || !link) throw new Error('Das gebaute HTML enthält keinen erkennbaren JS- oder CSS-Einstieg.');

function asset(path) {
  return readFile(new URL(path.replace(/^\//, ''), dist), 'utf8');
}

const [js, css] = await Promise.all([asset(script[1]), asset(link[1])]);
// The hosted build can use the web fonts. The file opened locally uses system fonts.
const offlineCss = css.replace(/@import\s*(?:url\([^)]*\)|"[^"]*"|'[^']*')\s*;/g, '');
const standalone = html
  .replace(script[0], () => '<script type="module">' + js.replace(/<\/script/gi, '<\\/script') + '</script>')
  .replace(link[0], () => '<style>' + offlineCss + '</style>');
await writeFile(new URL('lernen.html', dist), standalone);
