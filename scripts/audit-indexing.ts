// Lista as matérias públicas que ficam fora do índice do Google e o motivo.
// Uso: pnpm exec tsx scripts/audit-indexing.ts > docs/indexacao-fora-do-indice.md
import { articles } from '../src/content/articles';
import { noindexedArticles, publishedTranslations } from '../src/i18n/articles';
import { expiredGraceDays, minimumIndexableWords } from '../src/lib/editorial-quality';

const rows = noindexedArticles();
const reasons = { curta: 'curta', encerrada: 'prazo encerrado', original: 'original fora do índice' } as const;
const total = articles.length + publishedTranslations.length;
console.log('# Matérias fora do índice do Google\n');
console.log(`Gerado em ${new Date().toISOString().slice(0, 10)} com \`pnpm exec tsx scripts/audit-indexing.ts\`. As páginas seguem no ar com noindex,follow e voltam ao índice no build seguinte à expansão.\n`);
console.log(`Critérios: menos de ${minimumIndexableWords} palavras no texto, ou banner/oferta grátis encerrados há mais de ${expiredGraceDays} dias. Traduções acompanham o original.\n`);
console.log(`Fora do índice: ${rows.length} de ${total} páginas editoriais (${rows.filter(row => row.locale === 'pt-BR').length} de ${articles.length} em português).\n`);
console.log('| Página | Idioma | Motivo | Palavras |');
console.log('|---|---|---|---|');
for (const row of rows.toSorted((a, b) => (a.words ?? 0) - (b.words ?? 0) || a.path.localeCompare(b.path))) {
  console.log(`| ${row.path} | ${row.locale} | ${reasons[row.reason]} | ${row.words ?? ''} |`);
}
