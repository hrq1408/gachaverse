// Falha o build quando uma página exportada aponta para um endereço interno
// que não existe no export: o Google rastreia o link e registra 404.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.argv[2] ?? 'out';
const site = (process.env.SITE_URL ?? 'https://gachaversehub.com').replace(/\/$/, '');
const skip = ['/_next/', '/cdn-cgi/', '/_publicidade/'];

function htmlFiles(dir) {
  return readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

export function resolves(dir, href) {
  let path = href.split('#')[0].split('?')[0];
  try { path = decodeURIComponent(path.replaceAll('&amp;', '&')); } catch { return false; }
  const file = join(dir, path);
  return path.endsWith('/')
    ? existsSync(join(file, 'index.html')) || existsSync(file.replace(/\/$/, '') + '.html')
    : existsSync(file) || existsSync(file + '.html') || existsSync(join(file, 'index.html'));
}

export function brokenLinks(dir) {
  const broken = new Map();
  for (const file of htmlFiles(dir)) {
    for (const [, raw] of readFileSync(file, 'utf8').matchAll(/\s(?:href|src)="([^"]+)"/g)) {
      const href = raw.startsWith(site + '/') ? raw.slice(site.length) : raw;
      if (!href.startsWith('/') || href.startsWith('//') || skip.some(prefix => href.startsWith(prefix))) continue;
      if (resolves(dir, href)) continue;
      broken.set(href, [...(broken.get(href) ?? []), '/' + relative(dir, file)]);
    }
  }
  return broken;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const broken = brokenLinks(root);
  for (const [href, pages] of broken) console.error(`Link interno quebrado: ${href} (em ${pages.slice(0, 3).join(', ')})`);
  if (broken.size) process.exit(1);
  console.log('Links internos conferidos: nenhum endereço quebrado.');
}
