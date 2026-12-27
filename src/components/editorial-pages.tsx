import { silverPalaceRoster } from '@/content/silver-palace';
import { GameTopUps } from '@/features/partners/partner-offers';
import { endfieldCopy, endfieldOperators, endfieldSource, endfieldTrailer, endfieldRosterSource, endfieldCombatSource } from '@/content/endfield';
import { buildCharacters, characterPath } from '@/features/build-lab/catalog';
import Link from 'next/link';
import { AdBanner } from '@/components/ad-banner';
import { AdSlot } from '@/features/advertising/components';
import { ArticleCard, ArticleContents, ArticleHeader, ArticleReferences, GuideDetails, RelatedArticles } from './article';
import { PageHeading, SectionCard } from './catalog';
import { publishedSections } from '@/content/editorial';
import type { Article } from '@/content/articles';
import { games, type Game } from '@/content/catalog';
import { petitLaunch } from '@/content/petit-planet';
import { planetCenterLabel } from './planet-page';
import { articleGraph, jsonLd } from '@/lib/article-distribution';
import { site } from '@/lib/site';
import { guidesPath, homePath, type Locale } from '@/i18n/locales';
import { messages } from '@/i18n/messages';
import { gameHubPath, toolPath } from '@/i18n/tools';
import { gameDirectoryPath, localizedArticlePath, localizedArticles, localizedRelated, trackerGuidePath } from '@/i18n/visual-content';

const labels = {
  'pt-BR': { breadcrumb: 'Caminho da página', explore: 'Explore também', gameGuides: 'Ver guias do jogo', tools: 'Ferramentas e códigos', codes: 'Central de códigos', pity: 'Calculadora de pity', related: 'Guias relacionados', allGames: 'Todos os jogos', description: 'Consulte os canais oficiais e as instruções de resgate em português.', official: 'Site oficial do jogo', redeem: 'Códigos de resgate', available: 'Conteúdo disponível', guides: 'Guias de', author: 'Equipe editorial do GachaVerse', empty: 'Em preparação' },
  en: { breadcrumb: 'Breadcrumb', explore: 'Explore more', gameGuides: 'See game guides', tools: 'Tools and codes', codes: 'Redemption code center', pity: 'Pity calculator', related: 'Related guides', allGames: 'All games', description: 'Find official channels and redemption instructions in English.', official: 'Official game website', redeem: 'Redemption codes', available: 'Available content', guides: 'Guides for', author: 'GachaVerse editorial team', empty: 'In preparation' },
  es: { breadcrumb: 'Ruta de navegación', explore: 'Explora también', gameGuides: 'Ver guías del juego', tools: 'Herramientas y códigos', codes: 'Centro de códigos', pity: 'Calculadora de pity', related: 'Guías relacionadas', allGames: 'Todos los juegos', description: 'Consulta los canales oficiales y las instrucciones de canje en español.', official: 'Sitio oficial del juego', redeem: 'Códigos de canje', available: 'Contenido disponible', guides: 'Guías de', author: 'Equipo editorial de GachaVerse', empty: 'En preparación' },
} as const;

export function EditorialIndex({ locale, title, description, entries }: {
  locale: Locale; title: string; description: string; entries: { article: Article; href?: string; note?: string }[];
}) {
  return <div className="shell interior">
    <PageHeading eyebrow="GachaVerse" title={title} description={description} />
    <div className="content-stack">{entries.length ? entries.map(({ article, href, note }) => note
      ? <div key={article.slug}><ArticleCard article={article} locale={locale} href={href} level={2} /><p>{note}</p></div>
      : <ArticleCard key={article.slug} article={article} locale={locale} href={href} level={2} />)
      : <div className="panel"><h2>{labels[locale].empty}</h2></div>}</div>
  </div>;
}

const hubTools = {
  'pt-BR': { calendar: 'Calendário de banners', meta: 'Meta Center', pity: 'Calculadora de pity de Silver Palace' },
  en: { calendar: 'Banner calendar', meta: 'Meta Center', pity: 'Silver Palace pity calculator' },
  es: { calendar: 'Calendario de banners', meta: 'Centro Meta', pity: 'Calculadora de pity de Silver Palace' },
} as const;

const planetGuides = ['petit-planet-guia-pesca', 'petit-planet-guia-culinaria', 'petit-planet-guia-agricultura'] as const;
const planetGuideCopy = {
  'pt-BR': { heading: 'Escolha uma atividade para a próxima visita', actions: ['Pescar para uma tarefa ou receita', 'Preparar um prato sem desperdiçar ingredientes', 'Planejar o próximo plantio'] },
  en: { heading: 'Pick a task for your next visit', actions: ['Catch a fish for a task or recipe', 'Prepare a dish without wasting ingredients', 'Plan what to plant next'] },
  es: { heading: 'Elige una tarea para tu próxima visita', actions: ['Pescar para una tarea o receta', 'Preparar un plato sin desperdiciar ingredientes', 'Planificar la próxima siembra'] },
} as const;

export function EditorialGame({ game, locale }: { game: Game; locale: Locale }) {
  const c = labels[locale];
  const guides = localizedArticles(locale).filter(article => article.jogos.includes(game.slug));
  const codes = locale === 'pt-BR' ? gameHubPath(game.slug, locale) + 'codigos/' : toolPath('codes', locale) + game.slug + '/';
  return <div className="shell interior">
    <Link href={gameDirectoryPath(locale)} className="back-link">{c.allGames}</Link>
    {game.slug === 'petit-planet' && site.url && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd({
      '@context':'https://schema.org', '@type':'VideoGame', name:game.name,
      url: new URL(gameHubPath(game.slug, locale), site.url).href, sameAs:game.official,
      image: new URL(petitLaunch.cover, site.url).href, inLanguage:locale, datePublished:petitLaunch.starts,
      gamePlatform:['PC','Android','iOS'], publisher:{ '@type':'Organization', name:game.studio },
      genre:'Life simulation',
    }) }} />}
    <PageHeading eyebrow={game.studio} title={game.name} description={game.slug === 'petit-planet' ? petitLaunch.descriptions[locale] : game.slug === 'arknights-endfield' ? endfieldCopy[locale].intro : c.description} />
    <a className="button secondary official" href={game.official}>{c.official}</a>
    <Link className="button secondary official ml-2" href={codes}>{c.redeem}</Link>
    {game.slug === 'petit-planet' && <Link className="button primary official ml-2" href={toolPath('planet', locale)}>{planetCenterLabel(locale)}</Link>}
    <nav className="my-4 flex flex-wrap gap-2" aria-label={c.tools}>
      <Link className="button secondary" href={toolPath('calendar', locale)}>{hubTools[locale].calendar}</Link>
      {buildCharacters.some(character => character.game === game.slug) && <Link className="button secondary" href={toolPath('meta', locale)}>{hubTools[locale].meta}</Link>}
      {game.slug === 'silver-palace' && <Link className="button secondary" href={toolPath('pity', locale) + '#silver-palace'}>{hubTools[locale].pity}</Link>}
    </nav>
    {game.slug === 'petit-planet' && <section className="panel my-6" aria-labelledby="planet-guide-heading">
      <h2 id="planet-guide-heading">{planetGuideCopy[locale].heading}</h2>
      <ul>{planetGuides.map((slug, index) => <li key={slug}>
        <Link href={localizedArticlePath(slug, locale)}>{planetGuideCopy[locale].actions[index]}</Link>
      </li>)}</ul>
    </section>}
    {game.slug === 'arknights-endfield' && <>
      {site.url && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd({
        '@context':'https://schema.org', '@type':'VideoGame', name:game.name, inLanguage:locale,
        url:new URL(gameHubPath(game.slug,locale),site.url).href, sameAs:game.official,
        image:new URL('/images/jogos/arknights-endfield.webp',site.url).href,
        publisher:{ '@type':'Organization', name:game.studio }, genre:'Action RPG',
      }) }} />}
      <EndfieldOverview locale={locale} />
    </>}
    {game.slug === "silver-palace" && <SilverPalaceOverview locale={locale} />}
    {publishedSections(game).length > 0 && <h2 className="mb-4 text-xl font-bold">{c.available}</h2>}
    <div className="card-grid">{publishedSections(game).map(section => <SectionCard key={section.slug} section={section} game={game} locale={locale} />)}</div>
    <GameTopUps game={game.slug} name={game.name} locale={locale} />
    <AdSlot placement="game" locale={locale} />
    {guides.length > 0 && <><section id="guias" className="mt-8">
      <h2 className="mb-4 text-xl font-bold">{c.guides} {game.name}</h2>
      <div className="editorial-grid">{guides.map(article => <ArticleCard key={article.slug} article={article} locale={locale} />)}</div>
    </section></>}
  </div>;
}

function EndfieldOverview({ locale }: { locale: Locale }) {
  const c = endfieldCopy[locale];
  return <div className="content-stack editorial-stack my-6">
    <section className="panel">
      <h2>{c.operators}</h2>
      <ul className="card-grid">{endfieldOperators.map(operator => <li className="section-card" key={operator.name}>
        <strong>{operator.name}</strong>
        {operator.rarity && <p>{c.rarity} · {operator.rarity} ★</p>}
        {operator.equipment && <p>{c.equipment}: {operator.equipment}</p>}
      </li>)}</ul>
      <p><a href={endfieldRosterSource}>{c.operators} · GRYPHLINE</a></p>
      <p><a href={endfieldSource}>{c.source}</a></p>
      <p><a href={endfieldCombatSource}>{c.combat}</a></p>
    </section>
    <section className="panel"><h2>{c.recruitment}</h2><p>{c.kay}</p><p>{c.mimino}</p>
      <p>{c.next} <a href={endfieldTrailer}>{c.trailer}</a></p>
      <Link href={localizedArticlePath('the-game-awards-2026-anuncios-trailers', locale)}>The Game Awards 2026</Link>
    </section>
    <section className="panel"><h2>{c.codes}</h2><p>{c.codeNote}</p></section>
  </div>;
}

export function EditorialArticle({ article, locale, path, preview }: { article: Article; locale: Locale; path: string; preview?: string }) {
  const c = labels[locale];
  const game = games.find(entry => article.jogos.length === 1 && article.jogos.includes(entry.slug));
  const related = localizedRelated(article, locale);
  const character = locale === 'pt-BR' ? buildCharacters.find(row => row.guide === article.slug) : undefined;
  const crumbs = [
    { name: messages[locale].home, path: homePath(locale) },
    { name: messages[locale].guides, path: guidesPath(locale) },
    ...(game ? [{ name: game.name, path: gameHubPath(game.slug, locale) }] : []),
    { name: article.titulo, path },
  ];
  const codePath = game ? (locale === 'pt-BR' ? gameHubPath(game.slug, locale) + 'codigos/' : toolPath('codes', locale) + game.slug + '/') : toolPath('codes', locale);
  const author = article.autor === labels['pt-BR'].author ? c.author : article.autor;
  return <div className="shell interior">
    {site.url && !preview && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(articleGraph(article, crumbs, site.url, locale, author)) }} />}
    <nav className="article-breadcrumbs" aria-label={c.breadcrumb}>
      {crumbs.map(({ name, path }, index) => <span key={path} className="article-crumb">
        {index > 0 && <span aria-hidden="true">/</span>}
        {index === crumbs.length - 1 ? <span aria-current="page">{name}</span> : <Link href={path}>{name}</Link>}
      </span>)}
    </nav>
    <div className="article-columns"><article className="prose">
      {preview && <p className="panel">{preview}</p>}
      <ArticleHeader article={article} locale={locale} />
      <ArticleContents article={article} locale={locale} />
      {game && <nav className="my-4 flex flex-wrap gap-2" aria-label={c.tools}>
        <Link className="button secondary" href={codePath}>{c.redeem}</Link>
        {game.slug === 'petit-planet'
          ? <Link className="button secondary" href={toolPath('planet', locale)}>{planetCenterLabel(locale)}</Link>
          : <Link className="button secondary" href={toolPath('calendar', locale)}>{hubTools[locale].calendar}</Link>}
        {buildCharacters.some(row => row.game === game.slug) && <Link className="button secondary" href={toolPath('meta', locale)}>{hubTools[locale].meta}</Link>}
      </nav>}
      <GuideDetails article={article} locale={locale} />
      <div className="markdown-body" dangerouslySetInnerHTML={{ __html: article.html }} />
      {!preview && <AdBanner placement="articleBody" locale={locale} />}
      {character && <p><Link href={characterPath(character)}>Planejar equipamentos de {character.name} no Build Lab</Link></p>}
      <ArticleReferences article={article} locale={locale} />
    </article><aside className="article-sidebar" aria-label={c.explore}>
      {game && <section className="panel"><h2>{game.name}</h2><p><Link href={gameHubPath(game.slug, locale)}>{c.gameGuides}</Link></p></section>}
      <section className="panel"><h2>{c.tools}</h2>
        <ul><li><Link href={toolPath('codes', locale)}>{c.codes}</Link></li>
          <li><Link href={toolPath('pity', locale)}>{c.pity}</Link></li>
          <li><Link href={trackerGuidePath(locale)}>Warp Tracker</Link></li></ul>
      </section>
      <section className="panel article-sidebar-guides"><h2>{c.related}</h2>
        <ul>{related.map(entry => <li key={entry.slug}><Link href={localizedArticlePath(entry.slug, locale)}>{entry.titulo}</Link></li>)}</ul>
      </section>
    </aside></div>
    <RelatedArticles article={article} locale={locale} />
  </div>;
}

function SilverPalaceOverview({ locale }: { locale: Locale }) {
  const copy = {
    'pt-BR': ['Lançamento e instalação', 'Silver Palace estreou globalmente em 14/12/2026 para PC, iOS, Android e PS5. A Elementa recomenda espaço livre de 115 GB no PC, 40 GB no iOS, 35 GB no Android e 75 GB no PS5.', 'Download oficial', 'Requisitos completos e recompensas', 'Personagens confirmados', 'A Elementa confirma Cynthia II como recompensa de lançamento. Cordelia é uma recompensa de pré-registro anunciada para entrega pelo correio do jogo. Cinderella estreia em um banner limitado.'],
    en: ['Launch and installation', 'Silver Palace launched worldwide on December 14, 2026 for PC, iOS, Android and PS5. Elementa recommends 115 GB of free space on PC, 40 GB on iOS, 35 GB on Android and 75 GB on PS5.', 'Official download', 'Full requirements and rewards', 'Confirmed characters', 'Elementa confirms Cynthia II as a launch reward. Cordelia is an announced pre-registration reward delivered through in-game mail. Cinderella debuts in a limited banner.'],
    es: ['Lanzamiento e instalación', 'Silver Palace se lanzó en todo el mundo el 14 de diciembre de 2026 para PC, iOS, Android y PS5. Elementa recomienda 115 GB libres en PC, 40 GB en iOS, 35 GB en Android y 75 GB en PS5.', 'Descarga oficial', 'Requisitos completos y recompensas', 'Personajes confirmados', 'Elementa confirma a Cynthia II como recompensa de lanzamiento. Cordelia es una recompensa anunciada de prerregistro que llega por el correo del juego. Cinderella debuta en un banner limitado.'],
  }[locale];
  return <div className="content-stack editorial-stack my-6">
    <section className="panel"><h2>{copy[0]}</h2><p>{copy[1]}</p>
      <ul><li><a href="https://silverpalace.elementagames.com/en-us/">{copy[2]}</a></li>
        <li><a href="https://silverpalace.elementagames.com/ko-kr/newsDetail?id=244">{copy[3]}</a></li></ul>
    </section>
    <section className="panel"><h2>{copy[4]}</h2><p>{copy[5]}</p>
      <ul>{silverPalaceRoster.map(character => <li key={character.name}>
        <a href={character.source}>{character.name}</a> · {character.rarity} ★
      </li>)}</ul>
      <p><Link href={toolPath('pity', locale) + '#silver-palace'}>{locale === 'en' ? 'Silver Palace pity calculator' : 'Calculadora de pity de Silver Palace'}</Link></p>
    </section>
  </div>;
}
