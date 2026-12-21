import { reviewedIndexableSlugs } from './editorial-index-reviews';

// O piso é uma triagem para páginas que ainda aguardam decisão individual.
export const minimumIndexableWords = 250;
// Pacotes novos da redação automática entram já acima do piso, com folga.
export const minimumNewArticleWords = 350;
export const expiredGraceDays = 30;

type IndexableSource = {
  html: string;
  slug?: string;
  categoria: string;
  publicacao: string;
  periodo?: { inicio: string; fim: string };
};

export type IndexingDecision = { index: true } | { index: false; reason: 'curta' | 'encerrada'; words: number };

const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&(?:#\d+|\w+);/g, ' ');

export function textWords(text: string, locale: string) {
  let total = 0;
  for (const segment of new Intl.Segmenter(locale, { granularity: 'word' }).segment(text)) {
    if (segment.isWordLike) total++;
  }
  return total;
}

export const articleWords = (html: string, locale: string) => textWords(plain(html), locale);

const day = 86_400_000;

export function expiredAt(article: IndexableSource) {
  if (article.periodo) return Date.parse(article.periodo.fim);
  // Ofertas de jogos grátis valem por dias; a página perde utilidade de busca depois do prazo.
  if (article.categoria === 'jogos-gratuitos') return Date.parse(article.publicacao + 'T00:00:00Z') + 14 * day;
  return undefined;
}

export function indexingDecision(article: IndexableSource, locale: string, now = Date.now()): IndexingDecision {
  const words = articleWords(article.html, locale);
  const end = expiredAt(article);
  if (end !== undefined && now > end + expiredGraceDays * day) return { index: false, reason: 'encerrada', words };
  if (words > 0 && article.slug && reviewedIndexableSlugs.get(locale)?.has(article.slug)) return { index: true };
  if (words < minimumIndexableWords) return { index: false, reason: 'curta', words };
  return { index: true };
}
