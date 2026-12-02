import { z } from 'zod';
import { metaRoster, type MetaGame } from './meta';

export const collectionEntry = z.object({
  level: z.number().int().min(1).max(100),
  upgrades: z.number().int().min(0).max(6),
}).strict();
const collectionFile = z.object({
  version: z.literal(1),
  game: z.string(),
  entries: z.record(z.string(), collectionEntry),
}).strict();
export type Collection = z.infer<typeof collectionFile>['entries'];

export function parseCollection(raw: string, game: MetaGame): Collection {
  if (raw.length > 100_000) throw new Error('Arquivo excede o limite.');
  const decoded = collectionFile.parse(JSON.parse(raw));
  if (decoded.game !== game) throw new Error('Arquivo de outro jogo.');
  const ids = new Set(metaRoster.filter(row => row.game === game && row.availability === 'released').map(row => row.id));
  for (const id of Object.keys(decoded.entries)) {
    if (!ids.has(id)) throw new Error('Personagem desconhecido: ' + id);
  }
  return decoded.entries;
}

export const serializeCollection = (game: MetaGame, entries: Collection) => JSON.stringify({ version: 1, game, entries });
