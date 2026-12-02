import { z } from 'zod';
import { buildCharacters } from './catalog';
import { banners } from '@/content/banners';

const source = z.url({ protocol: /^https$/ });
const game = z.enum(['zenless-zone-zero', 'honkai-star-rail', 'genshin-impact', 'wuthering-waves']);
export type MetaGame = z.infer<typeof game>;
export const teamSize = { 'zenless-zone-zero': 3, 'honkai-star-rail': 4, 'genshin-impact': 4, 'wuthering-waves': 3 } as const;
const localized = z.object({ 'pt-BR': z.string().min(1), en: z.string().min(1), es: z.string().min(1) }).strict();
const rosterSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/), game, name: z.string().min(1), role: localized, element: localized,
  rarity: z.enum(['4', '5', 'A', 'S']), aliases: z.array(z.string().min(1)).default([]),
  source, banner: z.string().optional(), guide: z.string().optional(),
}).strict().transform(character => ({ ...character, portrait: '/images/characters/' + character.id + '.webp' }));

const label = (pt: string, en = pt, es = pt) => ({ 'pt-BR': pt, en, es });
const hsrWarp = 'https://www.hoyolab.com/article/47618004';
const wuwa35 = 'https://wutheringwaves.kurogames.com/m/en/main/news/detail/5091';

export const metaRoster = z.array(rosterSchema).parse([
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
for (const row of metaRoster) {
  if (row.banner && !banners.some(banner => banner.id === row.banner && banner.game === row.game)) throw new Error('Banner sem referência: ' + row.id);
}

export const teamEvidence = [{
  game: 'honkai-star-rail',
  characters: ['acheron'],
  source: 'https://hsr.hoyoverse.com/en-us/news/123034',
  text: {
    'pt-BR': 'Acheron acumula cargas quando efeitos negativos são aplicados aos inimigos. Ao escolher aliados, procure formas de aplicar efeitos negativos. O comunicado confirma o mecanismo, sem indicar uma equipe ideal.',
    en: 'Acheron gains charges when debuffs are applied to enemies. When choosing allies, look for ways to apply debuffs. The official notes confirm the mechanic without naming a best team.',
    es: 'Acheron acumula cargas al aplicar estados negativos a los enemigos. Al elegir aliados, busca formas de aplicar esos estados. Las notas oficiales confirman la mecánica sin indicar un equipo ideal.',
  },
}, {
  game: 'genshin-impact',
  characters: ['zibai', 'linnea'],
  source: 'https://genshin.hoyoverse.com/en/news/detail/103841',
  text: {
    'pt-BR': 'Zibai e Linnea são Geo. A dupla permite usar Ressonância Geo. As notas oficiais descrevem benefícios ligados a escudos; a composição ainda precisa de uma forma de manter o escudo para aproveitar esses efeitos.',
    en: 'Zibai and Linnea are Geo. The pair enables Geo Resonance. The official notes describe shield-related benefits; the lineup still needs a way to maintain a shield to benefit from them.',
    es: 'Zibai y Linnea son Geo. La pareja permite activar la resonancia Geo. Las notas oficiales describen beneficios ligados al escudo; el equipo aún necesita una forma de mantenerlo para aprovecharlos.',
  },
}] as const;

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
