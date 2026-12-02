import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const [input, output] = process.argv.slice(2);
if (!input || !output) throw new Error('Uso: node scripts/import-meta-catalog.mjs <índices locais> <diretório de propostas>');
const locales = [['en', 'en'], ['pt-BR', 'pt'], ['es', 'es']];
const read = async name => JSON.parse(await readFile(join(input, name), 'utf8'));
const labels = make => Object.fromEntries(locales.map(([locale, lang]) => [locale, make(lang)]));
const write = async (game, records) => {
  const ids = new Set();
  for (const row of records) {
    if (ids.has(row.id) || Object.values(row.names).some(name => !name)) throw new Error('Registro inválido: ' + row.id);
    ids.add(row.id);
  }
  await mkdir(output, { recursive: true });
  await writeFile(join(output, game + '.json'), JSON.stringify(records, null, 2) + '\n');
};

const gi = Object.fromEntries(await Promise.all(locales.map(async ([, lang]) => [
  lang, Object.fromEntries((await read('out-gi-' + lang + '.json')).map(row => [row.id, row])),
])));
const giIds = { 10000021: 'amber', 10000015: 'kaeya', 10000126: 'zibai' };
const giRows = Object.values(gi.en).filter(row => row.elementText !== 'None' && row.version &&
  (Number(row.version.split('.')[0]) < 7 || /^7\.[012]$/.test(row.version))).map(row => ({
  id: giIds[row.id] ?? (row.name === 'Linnea' ? 'linnea' : 'gi-' + row.id),
  names: labels(lang => gi[lang][row.id]?.name || row.name),
  element: labels(lang => gi[lang][row.id]?.elementText || row.elementText),
  role: labels(lang => gi[lang][row.id]?.weaponText || row.weaponText),
  rarity: String(row.rarity), version: row.version, availability: 'released',
}));
await write('genshin-impact', giRows);

const hsr = Object.fromEntries(await Promise.all(locales.map(async ([, lang]) => [
  lang, Object.fromEntries(await Promise.all(['characters','paths','elements'].map(async kind => [
    kind, await read('out-hsr-' + lang + '-' + kind + '.json'),
  ]))),
])));
const hsrIds = { 1009: 'asta', 1110: 'lynx', 1207: 'yukong', 1308: 'acheron', 1106: 'pela', 1218: 'jiaoqiu', 1304: 'aventurine' };
const trailblazer = { 'pt': 'Desbravador', en: 'Trailblazer', es: 'Trazacaminos' };
const hsrRows = Object.values(hsr.en.characters).filter(row => Number(row.id) < 8000 || Number(row.id) % 2 === 1).map(row => ({
  id: hsrIds[row.id] ?? 'hsr-' + row.id,
  names: labels(lang => {
    const name = hsr[lang].characters[row.id]?.name || row.name;
    return ['{NICKNAME}', 'March 7th'].includes(row.name)
      ? (row.name === '{NICKNAME}' ? trailblazer[lang] : name) + ' · ' + hsr[lang].paths[row.path].name
      : name;
  }),
  element: labels(lang => hsr[lang].elements[row.element].name),
  role: labels(lang => hsr[lang].paths[row.path].name),
  rarity: String(row.rarity),
  availability: ['1512','1513'].includes(row.id) ? 'unverified' : 'released',
}));
await write('honkai-star-rail', hsrRows);
