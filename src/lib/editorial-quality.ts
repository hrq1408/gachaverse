// Critérios de indexação por página editorial.
//
// Páginas curtas ou com prazo encerrado continuam públicas para quem chega pelo
// site, mas recebem noindex,follow e saem do sitemap, do hreflang e do IndexNow.
// Assim o Google avalia o domínio pelas páginas mais completas, e a expansão de
// uma matéria a devolve ao índice no build seguinte sem mudar a URL.

// O Google não conta palavras; o piso só separa notas curtas que não respondem
// uma dúvida sozinhas. Ajuste aqui e o sitemap acompanha no próximo build.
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
  // Revisões explícitas por versão. O limite de extensão sinaliza o restante para triagem.
  const reviewedGuide: Readonly<Record<string, string>> = {
    'pt-BR': 'petit-planet-amizade-presentes',
    en: 'petit-planet-friendship-gifts',
    es: 'petit-planet-amistad-regalos',
  };
  if (words > 0 && reviewedGuide[locale] && article.slug === reviewedGuide[locale]) return { index: true };
  if (words < minimumIndexableWords) return { index: false, reason: 'curta', words };
  return { index: true };
}
