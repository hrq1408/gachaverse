import { z } from 'zod';

export const kinds = ['daily', 'neighbors', 'crops', 'fish', 'recipes', 'resources', 'decor', 'events'] as const;
const item = z.object({
  id: z.string().min(1), name: z.string().trim().min(1).max(100), kind: z.enum(kinds),
  done: z.boolean(), favorite: z.boolean(), notes: z.string().max(240).optional(),
});
export type PlanetItem = z.infer<typeof item>;
const items = z.array(item).max(250);
export function readPlanetItems(raw: string) {
  try { return items.parse(JSON.parse(raw)); } catch { return []; }
}

export function planResources(target: number, stock: number, perBatch: number) {
  if (![target, stock, perBatch].every(Number.isSafeInteger) || target < 0 || stock < 0 || perBatch < 1) return null;
  const missing = Math.max(0, target - stock);
  return { missing, batches: Math.ceil(missing / perBatch) };
}

export function matchesPlanetItem(item: PlanetItem, query: string, locale: string) {
  const normalize = (value: string) => value.toLocaleLowerCase(locale).normalize('NFD').replace(/\p{M}/gu, '');
  const searchable = normalize(item.name + ' ' + (item.notes ?? ''));
  return normalize(query).trim().split(/\s+/).every(term => searchable.includes(term));
}
