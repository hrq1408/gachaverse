import Link from 'next/link';
import { ArticleCard } from './article';
import { SectionPage } from './page-frames';
import { freeGameCalendar, gamingCalendar } from '@/content/gaming-calendar';
import { gamingCategories, gamingDesks, type GamingCategory } from '@/lib/gaming-editorial';
import type { Locale } from '@/i18n/locales';
import { toolPath } from '@/i18n/tools';
import { localizedArticlePath, localizedArticles } from '@/i18n/visual-content';

const copy = {
  'pt-BR': { browse:'Editorias de games', free:'Jogos gratuitos da semana', all:'Ver todos', source:'Fonte oficial',
    kinds:{keep:'Grátis para manter',permanent:'Free-to-play permanente',demo:'Demonstração',weekend:'Fim de semana gratuito',trial:'Teste temporário', event:'Evento',release:'Lançamento',sale:'Promoção'} },
  en: { browse:'Gaming coverage', free:'Free games this week', all:'View all', source:'Official source',
    kinds:{keep:'Free to keep',permanent:'Free-to-play',demo:'Demo',weekend:'Free weekend',trial:'Limited-time trial',event:'Event',release:'Release',sale:'Sale'} },
  es: { browse:'Secciones de videojuegos', free:'Juegos gratis de la semana', all:'Ver todo', source:'Fuente oficial',
    kinds:{keep:'Gratis para conservar',permanent:'Free-to-play',demo:'Demo',weekend:'Fin de semana gratis',trial:'Prueba temporal',event:'Evento',release:'Lanzamiento',sale:'Oferta'} },
} as const;

function deskEntries(category: GamingCategory, locale: Locale) {
  return localizedArticles(locale).filter(article=>article.categoria===category ||
    (category==='noticias' && article.noticia));
}

export function GamingDeskLinks({ locale, current }: { locale: Locale; current?: GamingCategory }) {
  return <nav className="actions" aria-label={copy[locale].browse}>
    {gamingCategories.map(category=><Link key={category} className="button secondary"
      href={toolPath(gamingDesks[category].tool,locale)} aria-current={current===category?'page':undefined}>
      {gamingDesks[category][locale][0]}
    </Link>)}
  </nav>;
}

function ScheduleCards({ category, locale, heading: Heading = 'h3' }: {
  category: GamingCategory; locale: Locale; heading?: 'h2' | 'h3';
}) {
  const entries=category==='jogos-gratuitos'?freeGameCalendar:
    category==='eventos'?gamingCalendar.filter(row=>row.kind==='event'):
      category==='lancamentos'?gamingCalendar.filter(row=>row.kind!=='event'):[];
  if(!entries.length) return null;
  const fmt=new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeStyle:'short',timeZone:'UTC'});
  const day=new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeZone:'UTC'});
  return <ul className="card-grid">
    {entries.map(row=><li className="section-card" key={row.title}>
      <p className="eyebrow">{copy[locale].kinds[row.kind]} · {row.platform}</p>
      <Heading>{row.title}</Heading>
      <p><time dateTime={row.startsAt}>{(row.startsAt.length===10?day:fmt).format(new Date(row.startsAt))}</time>{row.endsAt&&
        <> – <time dateTime={row.endsAt}>{(row.endsAt.length===10?day:fmt).format(new Date(row.endsAt))}</time></>}{row.startsAt.length>10?' UTC':''}</p>
      <a href={row.source}>{copy[locale].source}<span className="sr-only"> · {row.title}</span></a>
    </li>)}
  </ul>;
}

export function GamingDesk({ category, locale }: { category: GamingCategory; locale: Locale }) {
  const [title,description]=gamingDesks[category][locale];
  return <SectionPage eyebrow="GachaVerse" title={title} description={description}>
    <GamingDeskLinks locale={locale} current={category} />
    <div className="content-stack">
      <ScheduleCards category={category} locale={locale} heading="h2" />
      <div className="editorial-grid">
        {deskEntries(category,locale).map(article=><ArticleCard key={article.slug} article={article} locale={locale}
          href={localizedArticlePath(article.slug,locale)} level={2} />)}
      </div>
    </div>
  </SectionPage>;
}

export function GamingHighlights({ locale }: { locale: Locale }) {
  const categories=['jogos-gratuitos','lancamentos'] as const;
  return <>
    {categories.map(category=><section key={category}>
      <div className="section-heading">
        <h2>{category==='jogos-gratuitos'?copy[locale].free:gamingDesks[category][locale][0]}</h2>
        <Link href={toolPath(gamingDesks[category].tool,locale)}>{copy[locale].all}
          <span className="sr-only"> · {gamingDesks[category][locale][0]}</span></Link>
      </div>
      <ScheduleCards category={category} locale={locale} />
    </section>)}
  </>;
}

export function GamingFrontPage({ locale }: { locale: Locale }) {
  const recent=localizedArticles(locale)
    .filter(article=>article.noticia || gamingCategories.some(category=>category===article.categoria && category!=='tendencias'))
    .sort((a,b)=>b.publicacao.localeCompare(a.publicacao)||Number(!b.jogos.length)-Number(!a.jogos.length));
  const featured=[...recent.slice(0,2),...deskEntries('tendencias',locale).slice(0,1)];
  return <section aria-labelledby="gaming-front-heading">
    <div className="section-heading"><h2 id="gaming-front-heading">
      {({'pt-BR':'Notícias recentes e assuntos em alta',en:'Latest news and trending topics',es:'Últimas noticias y tendencias'})[locale]}
    </h2></div>
    <GamingDeskLinks locale={locale} />
    <div className="editorial-grid">{featured.map(article=><ArticleCard key={article.slug} article={article} locale={locale} />)}</div>
  </section>;
}
