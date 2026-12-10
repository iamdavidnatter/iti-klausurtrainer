import { readFile, writeFile } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
const html = await readFile(new URL('index.html', dist), 'utf8');
const script = html.match(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/);
const link = html.match(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/);
if (!script || !link) throw new Error('Das gebaute HTML enthält keinen erkennbaren JS- oder CSS-Einstieg.');

function asset(path, encoding) {
  return readFile(new URL(path.replace(/^\//, ''), dist), encoding);
}

const [js, css] = await Promise.all([asset(script[1], 'utf8'), asset(link[1], 'utf8')]);
const webpUrl = /"((?:\.\/|\/)?assets\/[\w-]+\.webp)"/g;
const webpPaths = new Set([...js.matchAll(webpUrl)].map(([, path]) => path));
const images = new Map(await Promise.all([...webpPaths].map(async path => [
  path, 'data:image/webp;base64,' + (await asset(path)).toString('base64'),
])));
const standaloneJs = js.replace(webpUrl, (_, path) => JSON.stringify(images.get(path)));
// The hosted build can use the web fonts. The file opened locally uses system fonts.
const offlineCss = css.replace(/@import\s*(?:url\([^)]*\)|"[^"]*"|'[^']*')\s*;/g, '');
const standalone = html
  .replace(script[0], () => '<script type="module">' + standaloneJs.replace(/<\/script/gi, '<\\/script') + '</script>')
  .replace(link[0], () => '<style>' + offlineCss + '</style>');
await writeFile(new URL('lernen.html', dist), standalone);
