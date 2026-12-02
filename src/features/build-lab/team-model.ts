import type { Locale } from '@/i18n/locales';
import { metaRoster, teamSize, type MetaGame } from './meta';

export type RosterMember = (typeof metaRoster)[number];
export function variantGroup(id: string) {
  if (id.startsWith('rover-')) return 'rover';
  if (id.startsWith('traveler-')) return 'traveler';
  if (/^hsr-800[13579]$/.test(id)) return 'trailblazer';
  if (id === 'hsr-1001' || id === 'hsr-1224') return 'march-7th';
  return id;
}
export function displayedName(row: RosterMember, locale: Locale) {
  if (row.id === 'sunbringer') return { 'pt-BR': 'Alvorada', en: 'Sunbringer', es: 'Dama del Albor' }[locale];
  return row.names?.[locale] ?? row.name;
}
export function searchKey(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}
export function matchesCharacter(row: RosterMember, query: string) {
  const haystack = searchKey([row.name, ...row.aliases, ...Object.values(row.names ?? {}), ...Object.values(row.role ?? {})].join(' '));
  return searchKey(query).split(/\s+/).every(word => haystack.includes(word));
}
export function readSlots(raw: string, game: MetaGame): string[] {
  let data: unknown;
  try { data = JSON.parse(raw); } catch { data = []; }
  const ids = new Set(metaRoster.filter(row => row.game === game && row.availability === 'released').map(row => row.id));
  const groups = new Set<string>();
  return Array.from({ length: teamSize[game] }, (_, index) => {
    const id: unknown = Array.isArray(data) ? data[index] : '';
    if (typeof id !== 'string' || !ids.has(id) || groups.has(variantGroup(id))) return '';
    groups.add(variantGroup(id));
    return id;
  });
}
export function placeMember(slots: string[], id: string, active: number | null) {
  const index = active ?? slots.indexOf('');
  if (index < 0 || index >= slots.length || slots.some((value, slot) =>
    slot !== index && value && variantGroup(value) === variantGroup(id))) return slots;
  return slots.map((value, i) => i === index ? id : value);
}
