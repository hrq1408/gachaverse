import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const [input, output] = process.argv.slice(2);
const baseline = 'content/characters/rosters';
if (!input || !output) throw new Error('Uso: node scripts/enrich-meta-catalog.mjs <índices locais> <propostas>');
const read = async path => JSON.parse(await readFile(path, 'utf8'));
const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const names = (en, pt = en, es = en) => ({ en, 'pt-BR':pt, es });
const annotations = async (game, enrich) => {
  const current = await read(join(baseline, game + '.json'));
  const reviewed = current.map(enrich);
  await mkdir(output, { recursive:true });
  await writeFile(join(output, game + '.json'), JSON.stringify(reviewed, null, 2) + '\n');
  console.log(game + ': ' + reviewed.filter(row => row.element && row.role).length + '/' + reviewed.length + ' com atributo e função/arma');
  return new Set(current.map(row => row.id));
};

const avatars = await read(join(input, 'out-zzz-enka.json'));
const locs = await read(join(input, 'out-zzz-locs.json'));
const enAliases = {
  rina:'alexandrina-sebastiane', alice:'alice-thymefield', harumasa:'asaba-harumasa', burnice:'burnice-white',
  caesar:'caesar-king', ellen:'ellen-joe', evelyn:'evelyn-chevalier', grace:'grace-howard', miyabi:'hoshimi-miyabi',
  hugo:'hugo-vlad', jane:'jane-doe', koleda:'koleda-belobog', yanagi:'tsukishiro-yanagi', yuzuha:'ukinami-yuzuha',
  lycaon:'von-lycaon', anton:'anton-ivanov', ben:'ben-bigger', billy:'billy-kid', corin:'corin-wickes',
  manato:'komano-manato', nicole:'nicole-demara', piper:'piper-wheel', seth:'seth-lowell',
  remielle:'remielle-dan', 'starlight-billy':'starlight-billy',
};
const roles = {
  Attack:names('Attack','Ataque','Ataque'), Anomaly:names('Anomaly','Anomalia','Anómalo'),
  Defense:names('Defense','Defesa','Defensivo'), Stun:names('Stun','Atordoamento','Aturdidor'),
  Support:names('Support','Suporte','Auxiliar'), Rupture:names('Rupture','Ruptura','Disruptivo'),
  Armorer:names('Armorer','Armeiro','Armero'),
};
const attributes = {
  Elec:names('Electric','Elétrico','Eléctrico'), Fire:names('Fire','Fogo','Ígneo'), Ice:names('Ice','Gelo','Glacial'),
  Physics:names('Physical','Físico','Físico'), Ether:names('Ether','Éter','Etéreo'), Wind:names('Wind','Vento','Viento'),
  FireFrost:names('Frost','Geada','Escarcha'), AuricEther:names('Auric Ink','Tinta Áurica','Tinta áurica'),
  ZhenZhenAssault:names('Honed Edge','Fio Afiado','Filo afilado'),
  GenesisFlare:names('Genesis Flare','Chama Primordial','Fulgor de la génesis'),
  Lumen:names('Lumiflux','Lumiflux','Lumiflux'),
};
const clean = value => value?.replace(/\s+/g, ' ').trim();
const seed = await readFile(join(input, 'out-zzz-data.ts'), 'utf8');
const seedAliases = {
  billy:'billy-kid', ellen:'ellen-joe', koleda:'koleda-belobog', 'lucia-elowen':'lucia',
  'luciana-de-montefio':'lucy', 'nekomiya-mana':'nekomata', nicole:'nicole-demara',
  'orphie-magnusson-and-magus':'orphie-magus', 'pulchra-fellini':'pulchra',
  'starlight-billy-kid':'starlight-billy', 'vivian-banshee':'vivian', 'yidhari-murphy':'yidhari',
};
const versions = new Map([...seed.matchAll(/agent\("([a-z0-9-]+)",[^\r\n]+?, "(\d+\.\d+)", "20\d{2}-\d{2}-\d{2}"/g)]
  .map(([,id,version]) => [seedAliases[id] ?? id, version]));
const patchNotes = {
  norma:['3.0','164775'], velina:['3.0','164775'], pyrois:['3.0','164775'],
  'remielle-dan':['3.1','165414'], sigrid:['3.1','165414'], claret:['3.2','166000'], roxy:['3.2','166000'],
  phoenix:['3.3','166963'], severian:['3.3','166963'], sunbringer:['3.4','167562'], robin:['3.4','167562'], kafka:['3.4','167559'],
};
const zzz = new Map(Object.entries(avatars).map(([id, row]) => {
  const key = slug(locs.en[row.Name] ?? '');
  return [enAliases[key] ?? key, { id, row }];
}));
const knownAgents = await annotations('zenless-zone-zero', row => {
  const current = zzz.get(row.id);
  if (!current) return row;
  const v = current.row;
  const patch = patchNotes[row.id];
  return { ...row,
    source: patch ? 'https://zenless.hoyoverse.com/en-us/news/' + patch[1] : 'https://github.com/EnkaNetwork/API-docs/blob/master/store/zzz/avatars.json',
    names: names(row.names.en, clean(locs.pt[v.Name]) || row.names['pt-BR'], clean(locs.es[v.Name]) || row.names.es),
    aliases: [...new Set([...(row.aliases ?? []), row.names.en, locs.en[v.Name]].filter(Boolean))],
    element: attributes[v.ElementTypes[0]], role: roles[v.ProfessionType],
    version: patch?.[0] ?? row.version ?? versions.get(row.id),
    rarity: row.id === 'pyrois' ? undefined : row.rarity,
  };
});
console.log('ZZZ · nomes novos na fonte para revisão: ' +
  ([...zzz.keys()].filter(id => id && !knownAgents.has(id)).join(', ') || 'nenhum'));

const ww = Object.fromEntries(await Promise.all(['en','pt','es'].map(async lang => [
  lang, (await read(join(input, 'out-ww-' + lang + '.json'))).roleList,
])));
const keyOf = row => slug(row.Name) === 'shorekeeper' ? 'the-shorekeeper' : slug(row.Name);
const byName = new Map(ww.en.map(v => [keyOf(v), v]));
const localized = Object.fromEntries(['pt','es'].map(lang => [lang, new Map(ww[lang].map(v => [v.Id,v]))]));
const knownResonators = await annotations('wuthering-waves', row => {
  const en = byName.get(row.id);
  if (!en) {
    const confirmed = {
      hsin: ['5571', 'Electro', names('Rectifier','Retificador','Rectificador')],
      suoming: ['5571', 'Electro', names('Sword','Espada','Espada')],
      jingran: ['5339', 'Fusion', names('Broadblade','Lâmina larga','Mandoble')],
      qingxiao: ['5339', 'Aero', names('Sword','Espada','Espada')],
      lily: ['5783', 'Spectro', names('Pistols','Pistolas','Pistolas')],
    }[row.id];
    return confirmed ? { ...row, element:names(confirmed[1]), role:confirmed[2],
      source:'https://wutheringwaves.kurogames.com/en/main/news/detail/' + confirmed[0] } : row;
  }
  const pt = localized.pt.get(en.Id);
  const es = localized.es.get(en.Id);
  return { ...row,
    source: 'https://github.com/WuwaMetric/WuwaMetric-Data/blob/HEAD/en-us/character/index.json',
    names: names(row.names.en, pt?.Name ?? row.names['pt-BR'], es?.Name ?? row.names.es),
    element: names(en.Element.Name, pt?.Element.Name, es?.Element.Name),
    role: names(en.WeaponType.Name, pt?.WeaponType.Name, es?.WeaponType.Name),
  };
});
console.log('WuWa · nomes novos na fonte para revisão: ' +
  ([...byName.keys()].filter(id => !knownResonators.has(id)).join(', ') || 'nenhum'));
