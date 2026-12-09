import Link from 'next/link';
import { agendaFor } from '@/content/unified-agenda';
import { editorialDay } from '@/lib/editorial-news';
import type { Locale } from '@/i18n/locales';
import { agendaCopy } from '@/i18n/agenda';
import { localizedArticlePath } from '@/i18n/visual-content';

export function UnifiedAgenda({ locale }: { locale: Locale }) {
  const copy = agendaCopy[locale];
  const entries = agendaFor(editorialDay());
  const day = new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeZone:'UTC'});
  const clock = new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeStyle:'short',timeZone:'UTC'});
  const format = (value: string) => value.length > 10 ? clock.format(new Date(value)) + ' UTC' : day.format(new Date(value));
  return <section className="editorial-news-section" aria-labelledby="unified-agenda">
    <h2 id="unified-agenda">{copy.title}</h2>
    {entries.length ? <ul className="editorial-agenda">{entries.map(entry => <li key={entry.id} className="section-card">
      <p className="eyebrow">{copy[entry.kind]}</p>
      <h3>{entry.article ? <Link href={localizedArticlePath(entry.article, locale)}>{entry.title}</Link> : <a href={entry.source}>{entry.title}</a>}</h3>
      <p><time dateTime={entry.start}>{format(entry.start)}</time>{entry.end && <> – <time dateTime={entry.end}>{format(entry.end)}</time></>}</p>
    </li>)}</ul> : <p>{copy.empty}</p>}
  </section>;
}