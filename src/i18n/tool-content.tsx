import { MetaCenter } from '@/features/build-lab/meta-center';
import { SectionContent } from '@/components/catalog';
import { InstitutionalPage, SectionPage } from '@/components/page-frames';
import { PityPage } from '@/components/pity-page';
import { SearchPage } from '@/components/search-page';
import { NewsPage } from '@/components/news-page';
import { PlanetPage } from '@/components/planet-page';
import { sections, type Game } from '@/content/catalog';
import Link from 'next/link';
import { InstitutionalContent, institutionHeadings } from './institutional';
import type { TranslationLocale } from './locales';
import { gameHubPath, toolTitles, type ToolPage } from './tools';
import { gamingCategories, gamingDesks } from '@/lib/gaming-editorial';
import { GamingDesk } from '@/components/gaming-desk';

export function ToolContent({ page, locale, game }: { page: ToolPage; locale: TranslationLocale; game?: Game }) {
  if (page === 'planet') return <PlanetPage locale={locale} />;
  if (page === 'meta') return <MetaCenter locale={locale} />;
  if (page === 'news') return <NewsPage locale={locale} />;
  const desk=gamingCategories.find(category=>gamingDesks[category].tool===page);
  if(desk) return <GamingDesk category={desk} locale={locale} />;
  const [title, description] = toolTitles[locale][page];
  if (page === 'pity') return <PityPage locale={locale} />;
  if (page === 'search') return <SearchPage locale={locale} />;
  if (page === 'codes' || page === 'calendar') {
    const section = sections.find(entry => entry.slug === (page === 'codes' ? 'codigos' : 'calendario'))!;
    return <SectionPage eyebrow={game?.name ?? 'GachaVerse'} title={title} description={description}
      before={game && <Link href={gameHubPath(game.slug, locale)} className="back-link">{game.name}</Link>}>
      <SectionContent section={section} locale={locale} game={game} />
    </SectionPage>;
  }
  if (!(page in institutionHeadings[locale])) return null;
  const institution=page as keyof typeof institutionHeadings[typeof locale];
  const heading = institutionHeadings[locale][institution];
  return <InstitutionalPage eyebrow={heading.eyebrow} title={heading.title ?? title} description={description} as={page === 'about' ? 'div' : 'article'}>
    <InstitutionalContent page={institution} locale={locale} />
  </InstitutionalPage>;
}
