import { mkdtemp, writeFile, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const temp = await mkdtemp(join(tmpdir(), 'gachaverse-meta-'));
async function download(url, filename) {
  const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error('HTTP ' + response.status + ' · ' + url);
  await writeFile(join(temp, filename), await response.text());
}
try {
  for (const [lang, resultLanguage] of [['en','English'],['pt','Portuguese'],['es','Spanish']]) {
    const query = new URLSearchParams({ query:'names', matchCategories:'true', verboseCategories:'true', resultLanguage });
    await download('https://genshin-db-api.vercel.app/api/v5/characters?' + query, 'out-gi-' + lang + '.json');
    for (const kind of ['characters','paths','elements']) {
      await download('https://raw.githubusercontent.com/Mar-7th/StarRailRes/master/index_new/' + lang + '/' + kind + '.json', 'out-hsr-' + lang + '-' + kind + '.json');
    }
  }
  const proposals = join(temp, 'proposals');
  execFileSync(process.execPath, ['scripts/import-meta-catalog.mjs', temp, proposals]);
  for (const [lang, regional] of [['en','en-us'],['pt','pt-pt'],['es','es-es']]) {
    await download('https://raw.githubusercontent.com/WuwaMetric/WuwaMetric-Data/HEAD/' + regional + '/character/index.json', 'out-ww-' + lang + '.json');
  }
  for (const [remote, local] of [['avatars','enka'],['locs','locs']]) {
    await download('https://raw.githubusercontent.com/EnkaNetwork/API-docs/master/store/zzz/' + remote + '.json', 'out-zzz-' + local + '.json');
  }
  await download('https://raw.githubusercontent.com/Syqhu/zzz-api/HEAD/src/data.ts', 'out-zzz-data.ts');
  console.log(execFileSync(process.execPath, ['scripts/enrich-meta-catalog.mjs', temp, proposals], { encoding:'utf-8' }).trim());
  console.log('\n## Divergências para revisão\n');
  for (const game of ['genshin-impact','honkai-star-rail','zenless-zone-zero','wuthering-waves']) {
    const filename = game + '.json';
    const current = JSON.parse(await readFile(join('content/characters/rosters', filename), 'utf8'));
    const next = JSON.parse(await readFile(join(proposals, filename), 'utf8'));
    const byId = new Map(current.map(row => [row.id, row]));
    const nextIds = new Set(next.map(row => row.id));
    const differences = [
      ...next.filter(row => !byId.has(row.id)).map(row => 'Novo ID: ' + row.id),
      ...next.filter(row => byId.has(row.id) && JSON.stringify(byId.get(row.id)) !== JSON.stringify(row)).map(row => 'Campos diferentes: ' + row.id),
      ...current.filter(row => !nextIds.has(row.id)).map(row => 'Ausente na fonte: ' + row.id),
    ];
    console.log('- ' + game + ' · ' + (differences.join('; ') || 'sem divergências'));
  }
} finally {
  await rm(temp, { force:true, recursive:true });
}
