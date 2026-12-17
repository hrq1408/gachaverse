import { VerifiedReleases } from '@/components/verified-releases';
import { localizedArticlePath } from '@/i18n/visual-content';
import { ArticleCard } from '@/components/article';
import Link from 'next/link';
import { ArrowRight, BookOpen, Calculator, CalendarDays, ChartNoAxesColumnIncreasing, Gamepad2, Gift } from 'lucide-react';
import { AdBanner } from '@/components/ad-banner';
import { GameCard } from '@/components/catalog';
import { PetitLaunchCard, planetCenterLabel } from './planet-page';
import { games } from '@/content/catalog';
import { redemptionCodes, redemptionSnapshot } from '@/content/redemption';
import { codeStatus, isRecent } from '@/lib/redemption-status';
import { CopyRedemptionCode } from '@/components/copy-redemption-code';
import { BannerCalendar } from '@/components/banner-calendar';
import { banners } from '@/content/banners';
import { PartnerOffers } from '@/features/partners/partner-offers';
import { guidesPath, type Locale } from '@/i18n/locales';
import { gameDirectoryPath, localizedArticles, toolsDirectoryPath, trackerGuidePath } from '@/i18n/visual-content';
import { toolPath } from '@/i18n/tools';
import { localizedReward } from '@/i18n/catalog-copy';
import { GamingDeskLinks, GamingHighlights } from './gaming-desk';
import { editorialDay, selectHeadlines, isEditorialNews } from '@/lib/editorial-news';

const homeCopy = {
  "pt-BR": {
    "codes": "Códigos de resgate",
    "calendar": "Calendário de banners",
    "pity": "Calculadora de pity",
    "guides": "Guias e artigos",
    "quick": "Atalhos rápidos",
    "recent": "Códigos de resgate recentes",
    "central": "Ver central de códigos",
    "deadline": "Prazo oficial até",
    "unknown": "Prazo desconhecido",
    "empty": "Consulte a central para conferir os códigos disponíveis por jogo.",
    "games": "Jogos disponíveis",
    "allGames": "Ver todos os jogos",
    "allGuides": "Ver todos os artigos",
  },
  "en": {
    "codes": "Redemption codes",
    "calendar": "Banner calendar",
    "pity": "Pity calculator",
    "guides": "Guides and articles",
    "quick": "Quick links",
    "recent": "Recent redemption codes",
    "central": "View code center",
    "deadline": "Official deadline",
    "unknown": "Deadline unknown",
    "empty": "Visit the code center to check which codes are available for each game.",
    "games": "Featured games",
    "allGames": "View all games",
    "allGuides": "View all articles",
  },
  "es": {
    "codes": "Códigos de canje",
    "calendar": "Calendario de banners",
    "pity": "Calculadora de pity",
    "guides": "Guías y artículos",
    "quick": "Accesos rápidos",
    "recent": "Códigos de canje recientes",
    "central": "Ver centro de códigos",
    "deadline": "Plazo oficial hasta",
    "unknown": "Plazo desconocido",
    "empty": "Consulta el centro de códigos para ver los códigos disponibles de cada juego.",
    "games": "Juegos disponibles",
    "allGames": "Ver todos los juegos",
    "allGuides": "Ver todos los artículos",
  }
} as const;

export function PortalHome({ locale }: { locale: Locale }) {
  const c = homeCopy[locale];
  const entries = localizedArticles(locale);
  const codesHref = toolPath('codes', locale);
  const guidesHref = guidesPath(locale);
  const codeDeadline = new Intl.DateTimeFormat(locale, { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' });
  const shortcuts = [
    { title: c.codes, href: codesHref, icon: Gift },
    { title: c.calendar, href: toolPath('calendar', locale), icon: CalendarDays },
    { title: c.pity, href: toolPath('pity', locale), icon: Calculator },
    { title: 'Meta Center', href: toolPath('meta', locale), icon: Calculator },
    { title: planetCenterLabel(locale), href: toolPath('planet', locale), icon: Gamepad2 },
    { title: 'Warp Tracker', href: trackerGuidePath(locale), icon: ChartNoAxesColumnIncreasing },
    { title: c.guides, href: guidesHref, icon: BookOpen },
  ];
  const now = redemptionSnapshot;
  const codes = redemptionCodes
    .filter(entry => isRecent(entry, now) && ['no-prazo', 'sem-prazo'].includes(codeStatus(entry, now)))
    .sort((a, b) => (b.publishedOn ?? '').localeCompare(a.publishedOn ?? ''))
    .slice(0, 4);
  const today = editorialDay();
  const { highlights, feed: news } = selectHeadlines(entries, today);
  const currentNews = news.filter(article => article.publicacao === today);
  const [lead, ...secondary] = highlights;
  const guides = entries.filter(article => !isEditorialNews(article) && article.categoria === 'artigos').slice(0, 6);
  const editorial = ({
    'pt-BR': { heading: 'Notícias de jogos e guias gacha', intro: 'Acompanhe as novidades e encontre códigos, banners e ferramentas para os jogos que você joga.', top: 'Destaques', latest: 'Últimas notícias', all: 'Ver todas as notícias', guides: 'Guias recentes', tools: 'Ferramentas de gacha', allTools: 'Ver todas as ferramentas' },
    en: { heading: 'Gaming news and gacha guides', intro: 'Catch up on gaming news and find codes, banners, and tools for the games you play.', top: 'Top stories', latest: 'Latest news', all: 'View all news', guides: 'Recent guides', tools: 'Gacha tools', allTools: 'View all tools' },
    es: { heading: 'Noticias de juegos y guías gacha', intro: 'Ponte al día con las novedades y encuentra códigos, banners y herramientas para tus juegos.', top: 'Destacadas', latest: 'Últimas noticias', all: 'Ver todas las noticias', guides: 'Guías recientes', tools: 'Herramientas gacha', allTools: 'Ver todas las herramientas' },
  })[locale];
  const newsHref = toolPath('news', locale);

  return <>
    <div className="shell home-content editorial-shell editorial-home">
      <header className="editorial-intro">
        <h1>{editorial.heading}</h1><p>{editorial.intro}</p>
      </header>
      {lead && <section aria-labelledby="home-showcase-heading">
        <div className="section-heading"><h2 id="home-showcase-heading">{editorial.top}</h2><Link href={newsHref}>{editorial.all}</Link></div>
        <div className="lead-news-grid" data-editorial-showcase>
          <ArticleCard article={lead} locale={locale} variant="lead" priority />
          {secondary.length > 0 && <div className="lead-news-secondary">{secondary.map(article =>
            <ArticleCard key={article.slug} article={article} locale={locale} variant="secondary" />)}</div>}
        </div>
      </section>}
      <nav id="atalhos" className="home-shortcuts" aria-label={c.quick}>
        {shortcuts.map(({ title, href, icon: Icon }) => <Link className="shortcut" key={href} href={href}>
          <span className="shortcut-icon"><Icon size={22} aria-hidden="true" /></span>{title}<ArrowRight className="shortcut-arrow" size={16} aria-hidden="true" />
        </Link>)}
      </nav>
      {news.length > 0 && <section aria-labelledby="home-latest-heading">
        <div className="section-heading"><h2 id="home-latest-heading">{editorial.latest}</h2><Link href={newsHref}>{editorial.all}</Link></div>
        <GamingDeskLinks locale={locale} />
        <div className="news-feed-grid home-news-grid" data-editorial-feed>{(currentNews.length ? currentNews : news).slice(0, 6).map(article =>
          <ArticleCard key={article.slug} article={article} locale={locale} variant="compact" />)}</div>
      </section>}
      <section>
        <div className="section-heading"><h2>{locale === 'pt-BR' ? 'Em alta na redação' : locale === 'es' ? 'Destacados de la redacción' : 'Editor’s picks'}</h2>
          <Link href={toolPath('trends', locale)}>{locale === 'pt-BR' ? 'Ver editoria' : locale === 'es' ? 'Ver sección' : 'View coverage'}</Link></div>
        <ul className="actions">{['the-game-awards-2026-vencedores-gta-vi','the-game-awards-2026-anuncios-trailers','honkai-star-rail-final-fantasy-vii-tifa'].map((slug,index) =>
          <li key={slug}><Link className="button secondary" href={localizedArticlePath(slug,locale)}>{['The Game Awards · GOTY','The Game Awards · Trailers','Honkai: Star Rail × Final Fantasy VII'][index]}</Link></li>)}</ul>
      </section>
      <GamingHighlights locale={locale} />
      <section id="jogos">
        <div className="section-heading"><h2>{c.games}</h2><Link href={gameDirectoryPath(locale)}>{c.allGames}</Link></div>
        <div className="card-grid games-grid">{games.map(game => <GameCard key={game.slug} game={game} locale={locale} />)}</div>
    <VerifiedReleases locale={locale} />
      </section>
      <section>
        <div className="section-heading"><h2>{c.recent}</h2><Link href={codesHref}>{c.central}</Link></div>
        {codes.length ? <ul className="card-grid">{codes.map(({ game, code, expiresAt, rewards }) =>
          <li className="section-card home-code" key={game + code}>
            <Link className="home-code-game" href={locale === 'pt-BR' ? '/jogos/' + game + '/codigos/' : codesHref + game + '/'}>{games.find(entry => entry.slug === game)?.name}</Link>
            <code>{code}</code>
            <p>{rewards.map(reward => localizedReward(reward, locale).text).join(' · ')}</p>
            {expiresAt ? <p className="home-code-deadline">{c.deadline} <time dateTime={expiresAt}>{codeDeadline.format(new Date(expiresAt))}</time> (Brasília)</p>
              : <p className="home-code-deadline">{c.unknown}</p>}
            <CopyRedemptionCode entry={{ game, code, expiresAt }} locale={locale} />
          </li>)}</ul> : <p>{c.empty}</p>}
      </section>
      <AdBanner placement="home" locale={locale} /><PartnerOffers locale={locale} />
      <BannerCalendar entries={banners} snapshot={now} locale={locale} home />
      <PetitLaunchCard locale={locale} now={now} />
      <section>
        <div className="section-heading"><h2>{editorial.guides}</h2><Link href={guidesHref}>{c.allGuides}</Link></div>
        <div className="editorial-grid">{guides.map(article => <ArticleCard key={article.slug} article={article} locale={locale} />)}</div>
      </section>
      <section>
        <div className="section-heading"><h2>{editorial.tools}</h2><Link href={toolsDirectoryPath(locale)}>{editorial.allTools}</Link></div>
        <div className="home-shortcuts">{shortcuts.slice(2, 6).map(({ title, href, icon: Icon }) =>
          <Link className="shortcut" key={href} href={href}><span className="shortcut-icon"><Icon size={22} aria-hidden="true" /></span>{title}</Link>)}</div>
      </section>

    </div>
  </>;
}
