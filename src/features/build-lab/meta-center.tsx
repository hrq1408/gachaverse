import Link from 'next/link';
import { SectionPage } from '@/components/page-frames';
import { games } from '@/content/catalog';
import { banners } from '@/content/banners';
import { localizedArticlePath } from '@/i18n/visual-content';
import { gameHubPath, toolPath } from '@/i18n/tools';
import type { Locale } from '@/i18n/locales';
import { buildCharacters, characterPath } from './catalog';
import { metaRoster } from './meta';
import { metaCopy } from './copy';
import { BuildPicker, TeamBuilder } from './team';

export function MetaCenter({ locale = 'pt-BR' }: { locale?: Locale }) {
  const c = metaCopy[locale];
  return <SectionPage eyebrow="GachaVerse" title={c.title} description={c.lead}>
    <div className="meta-center">
    <section className="panel content-stack" aria-labelledby="meta-radar">
      <h2 id="meta-radar">{c.radar}</h2>
      <div className="card-grid">
        {buildCharacters.map(row => <article key={row.id} className="panel">
          <h3>{locale === 'en' && row.id === 'sunbringer' ? 'Sunbringer' : row.name}</h3>
          <p>{row.version} · {c.review}</p>
          {row.id === 'robin' && <p><strong>{c.change}:</strong> {c.confirmed} <a href="https://zenless.hoyoverse.com/en-us/news/167532">{c.source}</a></p>}
          <p>{c.stats}: {row.engine}</p>
          <p><Link href={localizedArticlePath(row.guide, locale)}>{c.guide}</Link> · <Link href={characterPath(row)}>{c.profile}</Link></p>
        </article>)}
      </div>
    </section>
    <TeamBuilder locale={locale} />
    <BuildPicker locale={locale} />
    <section className="content-stack" aria-labelledby="meta-roster">
      <h2 id="meta-roster">{c.roster}</h2>
      <div className="card-grid">
        {metaRoster.map(row => {
          const banner = banners.find(item => item.id === row.banner);
          const game = games.find(item => item.slug === row.game)!;
          return <article className="panel" key={row.id}>
            <h3>{row.name}</h3><p>{row.role[locale]} · {banner?.version}</p>
            <p><Link href={gameHubPath(row.game, locale)}>{game.name}</Link> · <Link href={toolPath('calendar', locale)}>{c.calendar}</Link></p>
            <p><a href={row.source}>{c.source}</a>{row.guide && <> · <Link href={localizedArticlePath(row.guide, locale)}>{c.guide}</Link></>}</p>
          </article>;
        })}
      </div>
    </section>
    </div>
  </SectionPage>;
}
