import Link from 'next/link';
import type { Locale } from '@/i18n/locales';
import { newsLabels } from '@/i18n/news';
import { toolPath } from '@/i18n/tools';
import { localizedArticles, localizedArticlePath } from '@/i18n/visual-content';
import { gamingCalendar } from '@/content/gaming-calendar';
import { editorialDay, selectHeadlines } from '@/lib/editorial-news';
import { ArticleCard } from './article';
import { GamingDeskLinks } from './gaming-desk';
import { EditorialDiscovery } from './editorial-discovery';
import { games } from '@/content/catalog';
import { localizedSection } from '@/i18n/visual-content';
import { selectEditorialNews } from '@/lib/editorial-news';
import { SectionPage } from './page-frames';

const copy = {
  'pt-BR': { featured: 'Destaques', latest: 'Últimas notícias', trending: 'Em alta', curated: 'Seleção editorial', events: 'Próximos eventos', all: 'Ver calendário de eventos' },
  en: { featured: 'Top stories', latest: 'Latest news', trending: 'Trending', curated: 'Editor’s picks', events: 'Upcoming events', all: 'View event calendar' },
  es: { featured: 'Destacadas', latest: 'Últimas noticias', trending: 'Tendencias', curated: 'Selección editorial', events: 'Próximos eventos', all: 'Ver calendario de eventos' },
} as const;

export function NewsPage({ locale }: { locale: Locale }) {
  const [title, description] = newsLabels[locale];
  const c = copy[locale];
  const articles = localizedArticles(locale);
  const today = editorialDay();
  const { highlights } = selectHeadlines(articles, today);
  const [lead, ...secondary] = highlights;
  const all = selectEditorialNews(articles);
  const displayEntries = all.map(article => ({
    id: article.slug, title: article.titulo, description: article.descricao, games: article.jogos,
    platforms: article.platforms ?? [], category: article.categoria,
    featured: highlights.some(item => item.slug === article.slug),
    card: <ArticleCard article={article} locale={locale} variant="compact" />,
  }));
  const gameOptions = games.filter(game => all.some(article => article.jogos.includes(game.slug)))
    .map(game => ({ value: game.slug, label: game.name }));
  const desks = [...new Set(all.map(article => article.categoria))]
    .map(value => ({ value, label: localizedSection(value, locale).title }));
  const trending = articles.filter(article => article.categoria === 'tendencias').slice(0, 3);
  const upcoming = gamingCalendar.filter(event => event.kind === 'event' && (event.endsAt ?? event.startsAt).slice(0, 10) >= today)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt)).slice(0, 4);
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' });

  return <SectionPage eyebrow="GachaVerse" title={title} description={description} editorial>
    <GamingDeskLinks locale={locale} current="noticias" />
    {lead && <section className="editorial-news-section" data-news-featured aria-labelledby="news-featured">
      <h2 id="news-featured">{c.featured}</h2>
      <div className="lead-news-grid" data-editorial-showcase>
        <ArticleCard article={lead} locale={locale} variant="lead" priority />
        {secondary.length > 0 && <div className="lead-news-secondary">{secondary.map(article =>
          <ArticleCard key={article.slug} article={article} locale={locale} variant="secondary" />)}</div>}
      </div>
    </section>}
    <div className="news-columns">
      {all.length > 0 && <section className="editorial-news-section" aria-labelledby="news-feed">
        <h2 id="news-feed">{c.latest}</h2>
        <EditorialDiscovery entries={displayEntries} locale={locale} games={gameOptions} desks={desks} />
      </section>}
      <aside className="news-sidebar">
        {trending.length > 0 && <section className="news-sidebar-panel" aria-labelledby="news-trending">
          <h2 id="news-trending">{c.trending}</h2>
          <p className="news-curated">{c.curated}</p>
          <ul>{trending.map(article => <li key={article.slug}><Link href={localizedArticlePath(article.slug, locale)}>{article.titulo}</Link></li>)}</ul>
        </section>}
        <section className="news-sidebar-panel" aria-labelledby="news-events">
          <h2 id="news-events">{c.events}</h2>
          {upcoming.length > 0 && <ul>{upcoming.map(event => <li key={event.title}>
            <Link href={localizedArticlePath(event.article, locale)}>{event.title}</Link>
            <time dateTime={event.startsAt}>{date.format(new Date(event.startsAt))}</time>
          </li>)}</ul>}
          <Link href={toolPath('events', locale)}>{c.all}</Link>
        </section>
      </aside>
    </div>
  </SectionPage>;
}
