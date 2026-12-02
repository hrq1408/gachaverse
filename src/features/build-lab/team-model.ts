import type { Locale } from '@/i18n/locales';
import { metaRoster, teamSize, type MetaGame } from './meta';

export type RosterMember = (typeof metaRoster)[number];
export function displayedName(row: RosterMember, locale: Locale) {
  if (row.id === 'sunbringer') return { 'pt-BR': 'Alvorada', en: 'Sunbringer', es: 'Dama del Albor' }[locale];
  return row.name;
}
export function searchKey(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}
export function matchesCharacter(row: RosterMember, query: string) {
  const haystack = searchKey([row.name, ...row.aliases, ...Object.values(row.role)].join(' '));
  return searchKey(query).split(/\s+/).every(word => haystack.includes(word));
}
export function readSlots(raw: string, game: MetaGame): string[] {
  let data: unknown;
  try { data = JSON.parse(raw); } catch { data = []; }
  const ids = new Set(metaRoster.filter(row => row.game === game).map(row => row.id));
  return Array.from({ length: teamSize[game] }, (_, index) => {
    const id: unknown = Array.isArray(data) ? data[index] : '';
    return typeof id === 'string' && ids.delete(id) ? id : '';
  });
}
export function placeMember(slots: string[], id: string, active: number | null) {
  const index = active ?? slots.indexOf('');
  if (slots.includes(id) || index < 0 || index >= slots.length) return slots;
  return slots.map((value, i) => i === index ? id : value);
}
