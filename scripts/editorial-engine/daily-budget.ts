import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

export const dailyEditorialLimit = 5;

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
  return Math.max(0, dailyEditorialLimit - revisions.filter(row => row.date === today).length);
}
