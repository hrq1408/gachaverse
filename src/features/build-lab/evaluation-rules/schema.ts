import type { Locale } from '@/i18n/locales';

type Text = Record<Locale, string>;
export const text = (pt: string, en: string, es: string): Text => ({ 'pt-BR': pt, en, es });
export const axes = ['synergy', 'offense', 'survival', 'rotation', 'resources', 'compatibility'] as const;
type Axis = typeof axes[number];
export type Finding = { id: string; axis: Axis; strength: 'positive' | 'gap' | 'conditional'; text: Text; source: string };
export type Context = { ids: ReadonlySet<string>; upgrades: Readonly<Record<string, number>> };
export type Rule = { when: (team: Context) => boolean; finding: Finding };
export const has = (...ids: string[]) => (team: Context) => ids.every(id => team.ids.has(id));
export const finding = (id: string, axis: Axis, strength: Finding['strength'], source: string, words: Text, when: Rule['when']): Rule =>
  ({ when, finding: { id, axis, strength, source, text: words } });
