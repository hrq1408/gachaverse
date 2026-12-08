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
