import { PartnerOffers } from '@/features/partners/partner-offers';
import { ScheduleGrid } from './gaming-schedule';
import Link from 'next/link';
import { ArticleCard } from './article';
import { SectionPage } from './page-frames';
import { articles } from '@/content/articles';
import { freeGameCalendar, gamingCalendar } from '@/content/gaming-calendar';
import { gamingCategories, gamingDesks, type GamingCategory } from '@/lib/gaming-editorial';
import type { Locale } from '@/i18n/locales';
import { toolPath } from '@/i18n/tools';
import { selectEditorialNews } from '@/lib/editorial-news';
import { localizedArticlePath, localizedArticles } from '@/i18n/visual-content';

const copy = {
  'pt-BR': { browse:'Editorias de games', free:'Jogos gratuitos disponíveis', all:'Ver todos', source:'Fonte oficial',
    kinds:{keep:'Grátis para manter',permanent:'Free-to-play permanente',demo:'Demonstração',weekend:'Fim de semana gratuito',trial:'Teste temporário', event:'Evento',release:'Lançamento',sale:'Promoção'} },
  en: { browse:'Gaming coverage', free:'Free games available', all:'View all', source:'Official source',
    kinds:{keep:'Free to keep',permanent:'Free-to-play',demo:'Demo',weekend:'Free weekend',trial:'Limited-time trial',event:'Event',release:'Release',sale:'Sale'} },
  es: { browse:'Secciones de videojuegos', free:'Juegos gratis disponibles', all:'Ver todo', source:'Fuente oficial',
    kinds:{keep:'Gratis para conservar',permanent:'Free-to-play',demo:'Demo',weekend:'Fin de semana gratis',trial:'Prueba temporal',event:'Evento',release:'Lanzamiento',sale:'Oferta'} },
} as const;

function deskEntries(category: GamingCategory, locale: Locale) {
  const articles = localizedArticles(locale);
  return category === 'noticias' ? selectEditorialNews(articles) : articles.filter(article => article.categoria === category);
}

export function GamingDeskLinks({ locale, current }: { locale: Locale; current?: GamingCategory }) {
  return <nav className="actions editorial-desk-nav" aria-label={copy[locale].browse}>
    {gamingCategories.map(category=><Link key={category} className="button secondary"
      href={toolPath(gamingDesks[category].tool,locale)} aria-current={current===category?'page':undefined}>
      {gamingDesks[category][locale][0]}
    </Link>)}
  </nav>;
}

const scheduleSnapshot = Date.now();

function ScheduleCards({ category, locale, compact = false }: {category: GamingCategory; locale: Locale; compact?: boolean}) {
 const free = category === 'jogos-gratuitos';
 const entries = free ? freeGameCalendar : category === 'eventos' ? gamingCalendar.filter(row=>row.kind==='event')
   : category === 'lancamentos' ? gamingCalendar.filter(row=>row.kind!=='event') : [];
 const articleLinks = compact ? {} : Object.fromEntries(entries.filter(({ article }) => articles.some(({ slug }) => slug === article))
   .map(({ article }) => [article, localizedArticlePath(article, locale)]));
 return entries.length ? <ScheduleGrid entries={entries} locale={locale} free={free} compact={compact} snapshot={scheduleSnapshot} articleLinks={articleLinks} /> : null;
}

export function GamingDesk({ category, locale }: { category: GamingCategory; locale: Locale }) {
  const [title,description]=gamingDesks[category][locale];
  return <SectionPage eyebrow="GachaVerse" title={title} description={description} editorial>
    <GamingDeskLinks locale={locale} current={category} />
    <div className="content-stack editorial-stack">
      <ScheduleCards category={category} locale={locale} />
      {category === "jogos-gratuitos" && <PartnerOffers locale={locale} />}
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
      <ScheduleCards category={category} locale={locale} compact />
    </section>)}
  </>;
}
