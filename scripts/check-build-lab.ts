import { readFile } from 'node:fs/promises';
import { articles } from '../src/content/articles';
import { banners } from '../src/content/banners';
import { buildCharacters, characterPath } from '../src/features/build-lab/catalog';
import { readYoutubeSnapshot } from './editorial-intelligence/youtube-snapshot';

async function main() {
  const input = process.argv[2];
  const snapshot = input ? await readFile(input, 'utf8').then(raw => readYoutubeSnapshot(JSON.parse(raw), new Date()))
    .catch(() => null) : null;
  const rows = ['## Pendências do Build Lab', ''];
  if (!snapshot) rows.push('O snapshot de canais oficiais está indisponível ou vencido. As pendências do catálogo continuam listadas.', '');
  for (const character of buildCharacters) {
    const guide = articles.find(entry => entry.slug === character.guide && entry.jogos.includes(character.game));
    const banner = banners.find(entry => entry.id === character.banner && entry.game === character.game);
    if (!guide || !banner) throw new Error('Referência editorial incompleta no Build Lab: ' + character.id);
    rows.push('- [' + character.name + '](https://gachaverse.pages.dev' + characterPath(character) + ') '
      + '· revisão de atributos, habilidades, equipes e custos após o lançamento.');
    const coveredVersion = character.version.split('.').map(Number);
    const updates = (snapshot?.announcements ?? []).filter(video => {
      if (video.game !== character.game || video.publishedAt.slice(0, 10) <= character.reviewedOn) return false;
      const terms = new Set([character.id, ...character.name.toLowerCase().split(/[()]+/).map(part => part.trim()).filter(Boolean)]);
      const title = video.title.toLowerCase();
      const named = [...terms].some(term => title.includes(term));
      const version = /\b(?:version|versão|versión|v)\s*(\d+)\.(\d+)/i.exec(video.title);
      return named || Boolean(version && (+version[1] > coveredVersion[0] ||
        (+version[1] === coveredVersion[0] && +version[2] > coveredVersion[1])));
    });
    for (const { id, publishedAt } of updates) {
      rows.push('  - [Comunicado oficial de ' + publishedAt.slice(0, 10) + '](https://www.youtube.com/watch?v=' + id + ') para triagem.');
    }
  }
  console.log(rows.join('\n'));
}

void main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
