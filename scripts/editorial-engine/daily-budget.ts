import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

// Uma matéria nova por dia: volume alto de páginas automáticas é risco na análise do AdSense.
export const dailyEditorialLimit = 1;
// Revisões de matérias existentes melhoram o que já está no ar e têm teto próprio.
export const dailyRevisionLimit = 5;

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
