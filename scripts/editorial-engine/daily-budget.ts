import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

// O teto conta temas originais, independentemente do número de idiomas.
export const dailyEditorialLimit = 3;
// Revisões de matérias existentes melhoram o que já está no ar e têm teto próprio.
export const dailyRevisionLimit = 5;

export function editorialDay(now = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo', dateStyle: 'short' }).format(now);
}

export function slotsForPublished(rows: readonly { slug: string; publicacao: string }[], day: string) {
  return editorialSlots(rows.filter(row => row.publicacao === day).map(row => row.slug));
}

export function editorialSlots(topics: Iterable<string>) {
  return Math.max(0, dailyEditorialLimit - new Set(topics).size);
}

export async function dailyRevisionSlots(today: string, directory = 'docs/editorial-engine/revisoes-aplicadas') {
  const receipts = await readdir(directory).catch(error => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  const revisions = await Promise.all(receipts.filter(name => name.endsWith('.json')).map(async name => {
    return JSON.parse(await readFile(join(directory, name), 'utf8')) as { date: string };
  }));
  return Math.max(0, dailyRevisionLimit - revisions.filter(row => row.date === today).length);
}
