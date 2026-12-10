import { readFile, readdir } from 'node:fs/promises';

export const dailyEditorialLimit = 5;

export function editorialSlots(topics: Iterable<string>) {
  return Math.max(0, dailyEditorialLimit - new Set(topics).size);
}

export async function dailyEditorialSlots(today: string, automatedTopics: string[]) {
  const receipts = await readdir('docs/editorial-engine/revisoes-aplicadas').catch(error => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  const revisions = await Promise.all(receipts.filter(name => name.endsWith('.json')).map(async name => {
    return JSON.parse(await readFile('docs/editorial-engine/revisoes-aplicadas/' + name, 'utf8')) as { date: string; slug: string };
  }));
  return editorialSlots([...automatedTopics, ...revisions.filter(row => row.date === today).map(row => row.slug)]);
}
