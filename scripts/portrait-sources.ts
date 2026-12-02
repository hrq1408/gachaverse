import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';

const source = z.url({ protocol: /^https$/ });
const game = z.enum(['honkai-star-rail', 'genshin-impact', 'zenless-zone-zero', 'wuthering-waves']);
const digest = z.string().regex(/^[a-f0-9]{64}$/);
export const approvalSchema = z.strictObject({
  game,
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  source,
  terms: source,
  credit: z.string().trim().min(1),
  scope: z.literal('monetized-editorial-catalog'),
  reviewedOn: z.iso.date(),
  sha256: digest,
  crop: z.strictObject({
    left: z.int().nonnegative(), top: z.int().nonnegative(),
    width: z.int().positive(), height: z.int().positive(),
  }).optional(),
});

export type Approval = z.infer<typeof approvalSchema>;
type Game = z.infer<typeof game>;
type Candidate = { game: Game; externalId: string; label: string; assets: string[]; source: string };
type CatalogRow = { game: Game; id: string; name: string; names?: { en: string }; element?: { en: string } };

const hsrIds: Record<string, string> = {
  asta:'1009', lynx:'1110', yukong:'1207', acheron:'1308', pela:'1106', jiaoqiu:'1218', aventurine:'1304',
};
const genshinIds: Record<string, string> = {
  amber:'10000021', kaeya:'10000015', zibai:'10000126', linnea:'10000130',
};
const zzzAliases: Record<string, string> = {
  rina:'alexandrina-sebastiane', alice:'alice-thymefield', harumasa:'asaba-harumasa',
  burnice:'burnice-white', caesar:'caesar-king', ellen:'ellen-joe', evelyn:'evelyn-chevalier',
  grace:'grace-howard', miyabi:'hoshimi-miyabi', hugo:'hugo-vlad', jane:'jane-doe',
  koleda:'koleda-belobog', yanagi:'tsukishiro-yanagi', yuzuha:'ukinami-yuzuha',
  lycaon:'von-lycaon', anton:'anton-ivanov', ben:'ben-bigger', billy:'billy-kid',
  corin:'corin-wickes', manato:'komano-manato', nicole:'nicole-demara', piper:'piper-wheel',
  seth:'seth-lowell', remielle:'remielle-dan',
};

export const exactSlug = (value: string) => value.normalize('NFKD').replace(/\p{M}/gu, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const sourcePaths = {
  hsr: 'https://raw.githubusercontent.com/Mar-7th/StarRailRes/master/',
  genshin: 'https://github.com/theBowja/genshin-db',
  zzz: 'https://github.com/EnkaNetwork/API-docs/blob/master/store/zzz/avatars.json',
  waves: 'https://github.com/WuwaMetric/WuwaMetric-Data/blob/HEAD/en-us/character/index.json',
};
const asset = z.string().optional();
const hsrSchema = z.record(z.string(), z.object({ name:z.string(), portrait:asset, preview:asset, icon:asset }));
const genshinSchema = z.array(z.object({
  id:z.int().positive(), name:z.string(),
  images:z.object({ cover1:asset, cover2:asset, portrait:asset, mihoyo_icon:asset, hoyowiki_icon:asset }).optional(),
}));
const wavesSchema = z.object({ roleList:z.array(z.object({ Id:z.int().positive(), Name:z.string(), RoleHeadIcon:asset })) });
const enkaSchema = z.record(z.string(), z.object({ Name:z.string(), Image:asset, CircleIcon:asset }));
const locsSchema = z.object({ en:z.record(z.string(), z.string()) });

export async function refreshPortraitIndexes(directory: string) {
  const results = new Map([
    ['out-hsr-en-characters.json', sourcePaths.hsr + 'index_new/en/characters.json'],
    ['out-gi-en.json', 'https://genshin-db-api.vercel.app/api/v5/characters?query=names&matchCategories=true&verboseCategories=true&resultLanguage=English'],
    ['out-zzz-enka.json', 'https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/zzz/avatars.json'],
    ['out-zzz-locs.json', 'https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/zzz/locs.json'],
    ['out-ww-en.json', 'https://raw.githubusercontent.com/WuwaMetric/WuwaMetric-Data/HEAD/en-us/character/index.json'],
  ]);
  const indexes = await Promise.all([...results].map(async ([file, url]) => {
    const response = await fetch(url, { signal:AbortSignal.timeout(25_000) });
    if (!response.ok) throw new Error('Índice indisponível: ' + file + ' · HTTP ' + response.status);
    return [file, JSON.stringify(await response.json())];
  }));
  await mkdir(directory, { recursive:true });
  await Promise.all(indexes.map(([file, data]) => writeFile(join(directory, file), data)));
}

export async function loadCandidates(directory: string) {
  const read = async (file: string): Promise<unknown> => JSON.parse(await readFile(join(directory, file), 'utf8'));
  const [hsr, genshin, zzz, locs, waves] = await Promise.all([
    read('out-hsr-en-characters.json').then(hsrSchema.parse),
    read('out-gi-en.json').then(genshinSchema.parse),
    read('out-zzz-enka.json').then(enkaSchema.parse),
    read('out-zzz-locs.json').then(locsSchema.parse),
    read('out-ww-en.json').then(wavesSchema.parse),
  ]);
  const make = (game: Game, externalId: string, label: string, urls: (string | undefined)[], source: string): Candidate =>
    ({ game, externalId, label, assets:[...new Set(urls.filter((url): url is string => /^https:\/\//.test(url ?? '')))], source });

  return [
    ...Object.entries(hsr).map(([id, row]) => make('honkai-star-rail', id, row.name,
      [row.portrait, row.icon, row.preview].map(path => path && sourcePaths.hsr + path),
      sourcePaths.hsr + 'index_new/en/characters.json')),
    ...genshin.map(row => make('genshin-impact', String(row.id), row.name, [
      row.images?.cover1, row.images?.cover2, row.images?.portrait, row.images?.mihoyo_icon, row.images?.hoyowiki_icon,
    ], sourcePaths.genshin)),
    ...Object.entries(zzz).map(([id, row]) => make('zenless-zone-zero', id, locs.en[row.Name] ?? '', [
      row.Image, row.CircleIcon,
    ].map(path => path?.startsWith('/ui/zzz/') ? 'https://enka.network' + path : undefined), sourcePaths.zzz)),
    ...waves.roleList.map(row => make('wuthering-waves', String(row.Id), row.Name, [row.RoleHeadIcon], sourcePaths.waves)),
  ];
}

export function matchCandidates(row: CatalogRow, candidates: Candidate[]) {
  return candidates.filter(candidate => {
    if (row.game !== candidate.game) return false;
    const label = exactSlug(candidate.label);
    switch (row.game) {
      case 'honkai-star-rail':
        return candidate.externalId === (hsrIds[row.id] ?? row.id.match(/^hsr-(\d+)$/)?.[1]);
      case 'genshin-impact':
        // Traveler records represent elements, while these source IDs represent avatars.
        if (row.id.startsWith('traveler-')) return false;
        return candidate.externalId === (genshinIds[row.id] ?? row.id.match(/^gi-(\d+)$/)?.[1])
          || (!row.id.startsWith('gi-') && label === exactSlug(row.names?.en ?? row.name));
      case 'zenless-zone-zero':
        return (zzzAliases[label] ?? label) === row.id || label === exactSlug(row.names?.en ?? row.name);
      case 'wuthering-waves':
        // Rover has two avatar IDs for each element. List both as candidates.
        return (label === 'shorekeeper' ? 'the-shorekeeper' : label) === row.id;
    }
  });
}
