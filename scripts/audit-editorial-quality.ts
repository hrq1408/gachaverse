import { articles } from '../src/content/articles';
import { publishedTranslations, translationPath } from '../src/i18n/articles';

const rows = [
  ...articles.map(article => ({ article, path: '/artigos/' + article.slug + '/', locale: 'pt-BR', stale: false })),
  ...publishedTranslations.map(entry => ({ ...entry, path: translationPath(entry) })),
];

const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&(?:#\d+|\w+);/g, ' ');
const paragraphs = (html: string) => [...html.matchAll(/<p>([\s\S]*?)<\/p>/g)]
  .map(([, body]) => plain(body).toLowerCase().replace(/\s+/g, ' ').trim())
  .filter(body => body.length >= 120);
const owners = new Map<string, Set<string>>();
for (const { article, locale, path } of rows) {
  for (const paragraph of paragraphs(article.html)) {
    const key = locale + '\0' + paragraph;
    const paths = owners.get(key) ?? new Set<string>();
    paths.add(path);
    owners.set(key, paths);
  }
}
console.log('# Triagem individual do catálogo editorial\n');
console.log('Sinais para direcionar leitura humana. Tamanho, listas e tabelas são descritivos. Referências declaradas não provam precisão nem sustentação factual. A estrutura estática não substitui teste de acessibilidade. A repetição exata não mede originalidade integral.\n');
console.log('Utilidade = listas, tabelas e links internos. Profundidade = termos e subtítulos. Experiência = presença de ALT e sumário. Evidências = URLs distintas e domínios. Precisão factual permanece em revisão. Traduções herdam as fontes do original.\n');
console.log('| Página | Idioma | Utilidade (listas / tabelas / links internos) | Originalidade (parágrafos também em outra página) | Profundidade (termos / subtítulos) | Precisão (triagem) | Evidências (URLs / domínios) | UX (ALT / sumário) |');
console.log('|---|---|---|---|---|---|---|---|');
for (const { article, locale, path, stale } of rows.toSorted((a, b) => a.path.localeCompare(b.path))) {
  const { html } = article;
  const count = (pattern: RegExp) => [...html.matchAll(pattern)].length;
  const words = [...new Intl.Segmenter(locale, { granularity: 'word' }).segment(plain(html))]
    .filter(word => word.isWordLike).length;
  const duplicates = new Set(paragraphs(html).filter(p => (owners.get(locale + '\0' + p)?.size ?? 0) > 1)).size;
  const sources = new Set(article.fontes.map(source => source.url));
  const domains = new Set([...sources].map(source => new URL(source).hostname));
  const flags = [stale && 'original alterado', article.periodo && Date.parse(article.periodo.fim) < Date.now() && 'período encerrado'].filter(Boolean);
  console.log(`| [${path}](https://gachaversehub.com${path}) | ${locale} | ${count(/<(?:ol|ul)>/g)} / ${count(/<table>/g)} / ${count(/href="\//g)} | ${duplicates} | ${words} / ${article.headings.length} | ${flags.join(', ') || 'conferência factual pendente'} | ${sources.size} / ${domains.size} | ${article.textoAlternativo ? 'sim' : 'não'} / ${article.headings.length ? 'sim' : 'não'} |`);
}
console.log(`\nTotal auditado por sinais automatizados: ${rows.length}.`);
