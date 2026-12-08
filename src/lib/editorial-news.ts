import type { Article } from '@/content/articles';

export function isEditorialNews(article: Pick<Article, 'noticia' | 'categoria'>) {
  return article.noticia === true || article.categoria === 'noticias';
}

export function selectEditorialNews<T extends Pick<Article, 'noticia' | 'categoria' | 'publicacao' | 'slug'>>(articles: readonly T[]) {
  const seen = new Set<string>();
  return articles.filter(isEditorialNews)
    .sort((a, b) => b.publicacao.localeCompare(a.publicacao))
    .filter(article => {
      if (seen.has(article.slug)) return false;
      seen.add(article.slug);
      return true;
    });
}

type Headline = Pick<Article, 'noticia' | 'categoria' | 'publicacao' | 'slug' | 'jogos' | 'editorial'>;
const day = 86_400_000;
const importance = { routine: 0, notable: 2, major: 5 } as const;

/** The desk uses an editorial score. It never consumes audience or search metrics. */
export function selectHeadlines<T extends Headline>(articles: readonly T[], today: string) {
  const recent = selectEditorialNews(articles).filter(article => article.publicacao <= today);
  const ranked = recent.map((article, position) => {
    const age = (Date.parse(today) - Date.parse(article.publicacao)) / day;
    const pinned = Boolean(article.editorial?.featuredUntil && article.editorial.featuredUntil >= today);
    const score = Math.max(-30, 14 - age) + importance[article.editorial?.importance ?? 'routine'];
    const subjects = [...new Set([
      ...article.jogos,
      ...(article.editorial?.subject ? [article.editorial.subject] : []),
    ])];
    return { article, position, pinned, score, age, subjects };
  }).sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.score - a.score || a.position - b.position);
  const fresh = ranked.filter(entry => entry.pinned || entry.age <= 14);
  const remaining = fresh.length >= 3 ? fresh : ranked;
  const occupied = new Set<string>();
  const highlights: T[] = [];
  const selections = [...remaining];
  while (selections.length && highlights.length < 3) {
    const distinct = selections.findIndex(entry => entry.subjects.every(subject => !occupied.has(subject)));
    const [entry] = selections.splice(distinct < 0 ? 0 : distinct, 1);
    highlights.push(entry.article);
    for (const subject of entry.subjects) occupied.add(subject);
  }
  const excluded = new Set(highlights.map(article => article.slug));
  return { highlights, feed: recent.filter(article => !excluded.has(article.slug)) };
}

export function editorialDay(now = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeZone: 'America/Sao_Paulo' }).format(now);
}
