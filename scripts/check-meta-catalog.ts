import { existsSync } from 'node:fs';
import { metaRoster, teamSize, type MetaGame } from '../src/features/build-lab/meta';

console.log('| Jogo | Jogáveis | Anunciados | Sem confirmação | Sem retrato | Sem atributo | Sem classe/arma | Sem versão |');
console.log('| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |');
for (const game of Object.keys(teamSize) as MetaGame[]) {
  const rows = metaRoster.filter(row => row.game === game);
  const count = (filter: (typeof rows)[number]['availability']) => rows.filter(row => row.availability === filter).length;
  const missingArt = rows.filter(row => !row.portrait || !existsSync('public' + row.portrait));
  const withoutFacts = rows.filter(row => !row.role);
  console.log('| ' + [game, count('released'), count('announced'), count('unverified'), missingArt.length,
    rows.filter(row => !row.element).length, withoutFacts.length, rows.filter(row => !row.version).length].join(' | ') + ' |');
  if (count('released') < teamSize[game]) throw new Error('Catálogo sem personagens suficientes: ' + game);
  if (missingArt.some(row => row.portrait)) throw new Error('Retrato publicado ausente em ' + game);
}
