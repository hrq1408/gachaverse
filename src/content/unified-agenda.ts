import { banners } from './banners';
import { gamingCalendar, freeGameCalendar } from './gaming-calendar';
import { gameEvents } from './petit-planet';

export const agendaKinds = ['banner','release','event','broadcast'] as const;
export type AgendaKind = typeof agendaKinds[number];
export type AgendaEntry = {
  id: string; kind: AgendaKind; title: string; start: string; end?: string;
  source: string; game?: string; article?: string;
};

export function agendaFor(today: string): AgendaEntry[] {
  const entries: AgendaEntry[] = [
    ...banners.map(banner => ({
      id: 'banner-' + banner.id, kind: 'banner' as const, title: banner.highlights.join(' · '),
      start: banner.start, end: banner.end, game: banner.game, source: banner.source,
    })),
    ...gamingCalendar.map(row => ({
      id: 'gaming-' + row.title, kind: row.kind === 'release' ? 'release' as const : row.format === 'broadcast' ? 'broadcast' as const : 'event' as const,
      title: row.title, start: row.startsAt, end: row.endsAt, source: row.source, article: row.article,
    })),
    ...freeGameCalendar.filter(row => row.kind !== 'permanent').map(row => ({
      id: 'access-' + row.title, kind: 'event' as const, title: row.title, start: row.startsAt, end: row.endsAt,
      source: row.source, article: row.article,
    })),
    ...gameEvents.flatMap(row => row.start ? [{
      id: 'game-' + row.id, game: row.game, kind: row.format ?? 'event' as const, title: row.name,
      start: row.start, end: row.end, source: row.source,
    }] : []),
  ];
  return entries.filter(row => (row.end ?? row.start).slice(0, 10) >= today)
    .sort((a, b) => Date.parse(a.start) - Date.parse(b.start) || a.id.localeCompare(b.id));
}
