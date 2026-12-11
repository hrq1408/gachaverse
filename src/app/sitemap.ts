import type { MetadataRoute } from 'next';
import { articles, publicPaths } from '@/content/editorial';
import { site } from '@/lib/site';
import { articleAlternates } from '@/i18n/articles';
import { guideAlternates, homeAlternates, internationalSitemapPaths, localizedNewsAlternates } from '@/i18n/seo';
import type { Alternates } from '@/i18n/locales';
import { legacyToolAlternates } from '@/i18n/tools';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = site.url;
  if (!origin) return [];
  const updated = new Map(articles.map(article => [`/artigos/${article.slug}/`, article.atualizacao]));
  function row(path: string, languages: Alternates = {}) {
    const lastModified = updated.get(path);
    return {
      url: new URL(path, origin).href,
      ...(lastModified && { lastModified }),
      ...((languages.en || languages.es) && { alternates: { languages: Object.fromEntries(
        Object.entries(languages).map(([locale, href]) => [locale, new URL(href, origin).href]),
      ) } }),
    };
  }
  return [
    ...publicPaths().map(path => row(path, path === '/' ? homeAlternates : path === '/conteudo/artigos/' ? guideAlternates()
      : path === '/noticias/' ? localizedNewsAlternates()
      : path.startsWith('/artigos/') ? articleAlternates(path.split('/')[2]) : legacyToolAlternates(path))),
    ...internationalSitemapPaths().map(({ path, languages }) => row(path, languages)),
  ];
}
