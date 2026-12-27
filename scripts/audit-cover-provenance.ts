import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { articles } from '../src/content/articles';

const audit = readFileSync('docs/auditoria-documental-capas.md', 'utf8');
const records = new Map<string, string>();
for (const line of audit.split(/\r?\n/)) {
  const match = /^\| ([a-z0-9-]+) \| `([^\x60]+)` \| (.+?) \|$/.exec(line);
  if (match) records.set(match[1] + '\0' + match[2], match[3]);
}

const rows = articles.map(article => {
  const path = join('public', article.imagem);
  const svg = 'docs/editorial-engine/capas/fonte/' + article.slug + '.svg';
  const evidence = records.get(article.slug + '\0' + article.imagem) ?? null;
  return {
    article: article.slug,
    image: article.imagem,
    sha256: createHash('sha256').update(readFileSync(path)).digest('hex'),
    alt: article.textoAlternativo,
    sourceFile: existsSync(svg) && evidence?.includes(svg.replace('docs/', '')) ? svg : null,
    documentaryEvidence: evidence,
  };
});
console.log(JSON.stringify(rows, null, 2));
