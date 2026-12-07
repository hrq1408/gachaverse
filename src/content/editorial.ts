import { buildCharacters, buildLabPath, characterPath } from '@/features/build-lab/catalog';
import { games, gamePath, sectionPath, sections, type Game, type Section } from './catalog';

import { articles, type Article } from './articles';
import { gameBanners } from './banners';
import { gameEvents } from './petit-planet';
import { gamingCategories, gamingDesks } from '@/lib/gaming-editorial';
import { toolPath } from '@/i18n/tools';
export { articles };
export const hasNews = () => articles.some(article => article.noticia || article.categoria === 'noticias');

export function findArticles(section: Section, game?: Game) {
  const entries = articles.filter((article) =>
    article.categoria === section.slug && (!game || article.jogos.includes(game.slug)),
  );
  if (section.slug === 'calendario') entries.sort((a, b) => Date.parse(a.periodo!.inicio) - Date.parse(b.periodo!.inicio));
  return entries;
}

export function contentPath(article: Article) {
  return `/artigos/${article.slug}/`;
}

export function publishedSections(game?: Game) {
  return sections.filter(section => sectionHasContent(section, game));
}

export function sectionHasContent(section: Section, game?: Game) {
  return (section.slug === 'personagens' && game && buildCharacters.some(row => row.game === game.slug)) ||
    section.slug === 'codigos' || (section.slug === 'calendario' && (gameBanners(game).length > 0 ||
      gameEvents.some(event => !game || event.game === game.slug))) ||
    findArticles(section, game).length > 0;
}

export function publicPaths() {
  return [
    '/', '/jogos/', '/sobre/', '/privacidade/', '/publicidade-e-afiliados/', '/anuncie/', '/contato/', '/ferramentas/', '/ferramentas/calculadora-pity/', '/ferramentas/warp-tracker/',
    ...publishedSections()
      .map((section) => sectionPath(section)),
    ...games.flatMap((game) => [
      gamePath(game),
      ...publishedSections(game)
        .map((section) => sectionPath(section, game)),
    ]),
    buildLabPath, '/ferramentas/petit-planet/',
    ...buildCharacters.map(characterPath),
    ...articles.map(contentPath),
    ...(hasNews() ? ['/noticias/'] : []),
    ...gamingCategories.filter(category => category !== 'noticias').map(category => toolPath(gamingDesks[category].tool,'pt-BR')),
  ];
}

