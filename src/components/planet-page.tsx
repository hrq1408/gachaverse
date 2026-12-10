import { ToolMethodology } from '@/components/tool-methodology';
import Image from 'next/image';
import Link from 'next/link';
import { gameEvents, petitLaunch } from '@/content/petit-planet';
import type { Locale } from '@/i18n/locales';
import { gameHubPath } from '@/i18n/tools';
import { PlanetCenter } from '@/features/petit-planet/center';
import { PlanetNeighbors, PlanetOffers } from '@/features/petit-planet/field-guides';

const labels = {
  'pt-BR': { launch:'Lançamento recente', open:'Explorar Petit Planet', official:'Anúncio oficial', until:'Até', from:'A partir de', center:'Central de Petit Planet' },
  en: { launch:'New release', open:'Explore Petit Planet', official:'Official notice', until:'Until', from:'From', center:'Petit Planet Center' },
  es: { launch:'Lanzamiento reciente', open:'Explorar Petit Planet', official:'Anuncio oficial', until:'Hasta', from:'Desde', center:'Centro de Petit Planet' },
};

export function EventNotices({ locale, game }: { locale: Locale; game?: string }) {
  const c = labels[locale];
  const date = new Intl.DateTimeFormat(locale, { dateStyle:'medium', timeStyle:'short', timeZone:'America/Sao_Paulo' });
  return gameEvents.filter(event => !game || event.game === game).map(event => {
    const stamp = event.end ?? event.start;
    return <section key={event.id} id={event.id} className="panel banner-record mt-6">
      <h2>{event.name}</h2>
      <p>{event.details[locale]}</p>
      {stamp && <p>{event.end ? c.until : c.from} <time dateTime={stamp}>{date.format(new Date(stamp))}</time> (UTC−3)</p>}
      <a href={event.source}>{c.official}</a>
    </section>;
  });
}

export const planetCenterLabel = (locale: Locale) => labels[locale].center;

export function PetitLaunchCard({ locale, now }: { locale: Locale; now: number }) {
  if (now < Date.parse(petitLaunch.starts) || now >= Date.parse(petitLaunch.featuredUntil)) return null;
  return <section className="planet-launch">
    <div><p className="eyebrow">{labels[locale].launch}</p><h2>Petit Planet</h2>
      <p>{petitLaunch.descriptions[locale]}</p>
      <Link className="button primary" href={gameHubPath('petit-planet', locale)}>{labels[locale].open}</Link>
    </div><Image src={petitLaunch.cover} alt="" width={640} height={360} />
  </section>;
}

export function PlanetPage({ locale }: { locale: Locale }) {
  return <div className="shell interior">
    <header className="planet-launch">
      <div><p className="eyebrow">Petit Planet · HoYoverse</p><h1>{labels[locale].center}</h1>
        <p>{petitLaunch.descriptions[locale]}</p>
        <Link className="button secondary" href={gameHubPath('petit-planet', locale)}>{labels[locale].open}</Link>
      </div><Image src={petitLaunch.cover} alt="" width={640} height={360} />
    </header>
    <PlanetCenter locale={locale} />
    <ToolMethodology tool="planet" locale={locale} />
    <PlanetNeighbors locale={locale} />
    <PlanetOffers locale={locale} />
    <EventNotices locale={locale} game="petit-planet" />
  </div>;
}
