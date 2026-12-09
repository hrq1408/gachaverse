export const editorialPlatforms = ['pc', 'steam', 'epic', 'ps5', 'xbox-series', 'switch', 'android', 'ios'] as const;
export type EditorialPlatform = typeof editorialPlatforms[number];
export const platformNames: Record<EditorialPlatform, string> = {
  pc: 'PC', steam: 'Steam', epic: 'Epic Games Store', ps5: 'PS5', 'xbox-series': 'Xbox Series',
  switch: 'Nintendo Switch', android: 'Android', ios: 'iOS',
};

export type DiscoveryRow = {
  id: string; title: string; description: string; games: readonly string[];
  platforms: readonly EditorialPlatform[]; category: string; featured: boolean;
};

function normalize(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

export function filterEditorial<T extends DiscoveryRow>(rows: readonly T[], { query, game, category, platform }: {
  query: string; game: string; category: string; platform: string;
}) {
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean);
  return rows.filter(row =>
    (!game || row.games.includes(game)) && (!category || row.category === category) &&
    (!platform || row.platforms.some(value => value === platform)) &&
    terms.every(term => normalize(row.title + ' ' + row.description).includes(term)));
}

export function editorialPage<T>(rows: readonly T[], page: number, size: number) {
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const current = Math.max(1, Math.min(pages, page));
  return { current, pages, rows: rows.slice((current - 1) * size, current * size) };
}
