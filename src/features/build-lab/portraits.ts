import { z } from 'zod';
import records from '../../../content/characters/portraits.json';

const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const base = {
  game: z.enum(['honkai-star-rail','genshin-impact','zenless-zone-zero','wuthering-waves']),
  id,
  path: z.string().regex(/^\/images\/characters\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.webp$/),
};
const entry = z.discriminatedUnion('kind', [
  z.strictObject({ ...base, kind:z.literal('concept') }),
  z.strictObject({ ...base, kind:z.literal('editorial'), credit:z.string().trim().min(1), source:z.url({protocol:/^https$/}) }),
]);

export const characterPortraits = z.array(entry).parse(records);
const registry = new Map<string, (typeof characterPortraits)[number]>();
for (const row of characterPortraits) {
  const key = row.game + '/' + row.id;
  if (registry.has(key)) throw new Error('Retrato duplicado: ' + key);
  registry.set(key,row);
}

export function findPortrait(game: string, id: string) {
  return registry.get(game + '/' + id) ?? null;
}
