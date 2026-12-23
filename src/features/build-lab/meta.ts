import { z } from 'zod';
import { buildCharacters } from './catalog';
import { banners } from '@/content/banners';
import { findPortrait } from './portraits';
import hsr from '../../../content/characters/rosters/honkai-star-rail.json';
import genshin from '../../../content/characters/rosters/genshin-impact.json';
import genshinReviewed from '../../../content/characters/rosters/genshin-confirmados.json';
import zzz from '../../../content/characters/rosters/zenless-zone-zero.json';
import waves from '../../../content/characters/rosters/wuthering-waves.json';

const source = z.url({ protocol: /^https$/ });
const game = z.enum(['zenless-zone-zero', 'honkai-star-rail', 'genshin-impact', 'wuthering-waves']);
export type MetaGame = z.infer<typeof game>;
export const teamSize = { 'zenless-zone-zero': 3, 'honkai-star-rail': 4, 'genshin-impact': 4, 'wuthering-waves': 3 } as const;
const localized = z.object({ 'pt-BR': z.string().min(1), en: z.string().min(1), es: z.string().min(1) }).strict();
const rosterSchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), game, name: z.string().min(1),
  names: localized.optional(), role: localized.optional(), element: localized.optional(), classification: localized.optional(),
  rarity: z.enum(['4', '5', 'A', 'S']).optional(), aliases: z.array(z.string().min(1)).default([]),
  source, banner: z.string().optional(), guide: z.string().optional(), version: z.string().regex(/^\d+\.\d+$/).optional(),
  availability: z.enum(['released','announced','unverified']).default('released'),
}).strict();

const label = (pt: string, en = pt, es = pt) => ({ 'pt-BR': pt, en, es });
const hsrWarp = 'https://www.hoyolab.com/article/47618004';
const wuwa35 = 'https://wutheringwaves.kurogames.com/m/en/main/news/detail/5091';

const legacy = z.array(rosterSchema).parse([
  ...buildCharacters.map(row => ({
    id: row.id, game: row.game, name: row.id === 'sunbringer' ? 'Sunbringer' : row.name,
    rarity: row.rarity, element: row.id === 'robin' ? label('Éter', 'Ether', 'Etéreo') : label('Chama Primordial', 'Genesis Flare', 'Fulgor de la génesis'),
    role: row.id === 'robin' ? label('Defesa', 'Defense', 'Defensa') : label('Armeiro', 'Armorer', 'Armero'),
    aliases: row.id === 'sunbringer' ? ['Alvorada', 'Dama del Albor'] : [],
    source: row.sources[0], banner: row.banner, guide: row.guide,
  })),
  { id: 'anby', game: 'zenless-zone-zero', name: 'Anby Demara', rarity: 'A',
    role: label('Atordoamento', 'Stun', 'Aturdidor'), element: label('Elétrico', 'Electric', 'Eléctrico'),
    source: 'https://wiki.hoyolab.com/pc/zzz/entry/2' },
  { id: 'acheron', game: 'honkai-star-rail', name: 'Acheron', rarity: '5', role: label('Inexistência', 'Nihility', 'Nihilidad'),
    element: label('Raio', 'Lightning', 'Rayo'), source: hsrWarp, banner: 'hsr-47-fase-2-personagens', guide: 'hsr-4-7-banners-fase-2' },
  { id: 'asta', game: 'honkai-star-rail', name: 'Asta', rarity: '4', role: label('Harmonia', 'Harmony', 'Armonía'),
    element: label('Fogo', 'Fire', 'Fuego'), source: hsrWarp, banner: 'hsr-47-fase-2-personagens' },
  { id: 'lynx', game: 'honkai-star-rail', name: 'Lynx', rarity: '4', role: label('Abundância', 'Abundance', 'Abundancia'),
    element: label('Quântico', 'Quantum', 'Cuántico'), source: hsrWarp, banner: 'hsr-47-fase-2-personagens' },
  { id: 'yukong', game: 'honkai-star-rail', name: 'Yukong', rarity: '4', role: label('Harmonia', 'Harmony', 'Armonía'),
    element: label('Imaginário', 'Imaginary', 'Imaginario'), source: hsrWarp, banner: 'hsr-47-fase-2-personagens' },
  { id: 'ellen-hsr', game: 'honkai-star-rail', name: 'Ellen', rarity: '5', version: '4.8',
    role: label('Destruição', 'Destruction', 'Destrucción'), element: label('Gelo', 'Ice', 'Hielo'),
    source: 'https://www.hoyolab.com/article/47904098', banner: 'hsr-48-colab-personagens', guide: 'honkai-star-rail-4-8-transmissao' },
  { id: 'astra-yao-hsr', game: 'honkai-star-rail', name: 'Astra Yao', rarity: '5', version: '4.8',
    role: label('Harmonia', 'Harmony', 'Armonía'), element: label('Quântico', 'Quantum', 'Cuántico'),
    source: 'https://www.hoyolab.com/article/47838044', banner: 'hsr-48-colab-personagens', guide: 'honkai-star-rail-astra-yao-gratis' },
  { id: 'robin-summeretto', game: 'honkai-star-rail', name: 'Robin • Summeretto', rarity: '5', version: '4.8',
    role: label('Recordação', 'Remembrance', 'Reminiscencia'), element: label('Vento', 'Wind', 'Viento'),
    source: 'https://www.hoyolab.com/article/47904098', banner: 'hsr-48-robin-summeretto', guide: 'honkai-star-rail-4-8-transmissao' },
  { id: 'zibai', game: 'genshin-impact', name: 'Zibai', rarity: '5', role: label('Dano', 'Damage dealer', 'Daño'), element: label('Geo'),
    source: 'https://www.hoyolab.com/article/43220659', banner: 'gi-72-personagens' },
  { id: 'linnea', game: 'genshin-impact', name: 'Linnea', rarity: '5', role: label('Suporte', 'Support', 'Apoyo'), element: label('Geo'),
    source: 'https://genshin.hoyoverse.com/en/news/detail/163454', banner: 'gi-72-personagens' },
  { id: 'amber', game: 'genshin-impact', name: 'Amber', rarity: '4', role: label('Arco', 'Bow', 'Arco'), element: label('Pyro'),
    source: 'https://wiki.hoyolab.com/pc/genshin/entry/14' },
  { id: 'kaeya', game: 'genshin-impact', name: 'Kaeya', rarity: '4', role: label('Espada', 'Sword', 'Espada'), element: label('Cryo'),
    source: 'https://wiki.hoyolab.com/pc/genshin/entry/9' },
  { id: 'sigrika', game: 'wuthering-waves', name: 'Sigrika', rarity: '5',
    role: label('Manoplas', 'Gauntlets', 'Guanteletes'), element: label('Aero'),
    source: 'https://wutheringwaves.kurogames.com/en/main/news/detail/4403', banner: 'wuwa-38-ressonadores', guide: 'wuthering-waves-3-8-eventos-dezembro' },
  { id: 'yangyang-xuanling', game: 'wuthering-waves', name: 'Yangyang: Xuanling', rarity: '5',
    role: label('Dano principal', 'Main damage dealer', 'Daño principal'), element: label('Havoc', 'Havoc', 'Destrucción'), source: wuwa35 },
  { id: 'suisui', game: 'wuthering-waves', name: 'Suisui', rarity: '5',
    role: label('Suporte e cura', 'Support and healer', 'Apoyo y curación'), element: label('Glacio'), source: wuwa35 },
]);
const snapshots = [
  ['honkai-star-rail', hsr, 'https://github.com/Mar-7th/StarRailRes/tree/master/index_new'],
  ['genshin-impact', [...genshin, ...genshinReviewed], 'https://github.com/theBowja/genshin-db'],
  ['zenless-zone-zero', zzz, 'https://www.icy-veins.com/zenless-zone-zero/agents'],
  ['wuthering-waves', waves, 'https://senseos.gg/wiki/wuthering-waves/resonators/'],
] as const;
export function validateRoster(records: unknown) {
  const rows = z.array(rosterSchema).parse(records);
  const ids = new Set<string>();
  for (const row of rows) {
    const key = row.game + '/' + row.id;
    if (ids.has(key)) throw new Error('Personagem duplicado: ' + key);
    ids.add(key);
  }
  return rows;
}
const imported = validateRoster(snapshots.flatMap(([gameId, entries, origin]) => entries.map(row => ({
  ...row, game: gameId, name: row.names.en, source: 'source' in row ? row.source : origin,
}))));
const legacyByKey = new Map(legacy.map(row => [row.game + '/' + row.id, row]));
const markers = new Set(imported.map(row => row.game + '/' + row.id));
export const metaRoster = validateRoster([
  ...legacy.filter(row => !markers.has(row.game + '/' + row.id)),
  ...imported.map(row => {
    const previous = legacyByKey.get(row.game + '/' + row.id);
    const classification = row.role;
    return previous ? { ...row, ...previous, names: row.names, version: row.version, classification } : { ...row, classification };
  }),
]).map(row => ({ ...row, portrait: findPortrait(row.game,row.id)?.path ?? null }));
for (const row of metaRoster) {
  if (row.banner && !banners.some(banner => banner.id === row.banner && banner.game === row.game)) throw new Error('Banner sem referência: ' + row.id);
}

export const tierListSchema = z.object({
  game, version: z.string().regex(/^\d+\.\d+$/), mode: z.string().trim().min(1),
  methodology: localized, reviewedOn: z.iso.date(),
  entries: z.array(z.object({ character: z.string(), tier: z.string().trim().min(1),
    explanation: localized, sources: z.array(source).nonempty() }).strict()).nonempty(),
}).strict().superRefine((list, ctx) => {
  const ids = new Set<string>();
  for (const [index, entry] of list.entries.entries()) {
    if (ids.has(entry.character) || !metaRoster.some(row => row.game === list.game && row.id === entry.character)) {
      ctx.addIssue({ code: 'custom', path: ['entries', index, 'character'], message: 'Personagem repetido ou sem referência no jogo.' });
    }
    ids.add(entry.character);
  }
});
