import type { RedemptionCode } from '../src/content/redemption';
import { validateCodes } from '../src/content/redemption';
import { officialChannels, type Evidence } from './redemption-sources';

const labels = {
  "silver-palace": "Reactor Crystals",
  'honkai-star-rail': 'Jades Estelares',
  'genshin-impact': 'Gemas Essenciais',
  'zenless-zone-zero': 'Policromos',
  'wuthering-waves': 'Astrites',
  'petit-planet': 'Curio Sea Whistles',
  'arknights-endfield': 'Oroberyl',
} as const;

export function planCodePublication(catalog: RedemptionCode[], findings: Evidence[], failed: readonly string[], now: number) {
  const key = (entry: Pick<Evidence, 'game' | 'code'>) => entry.game + ':' + entry.code.toUpperCase();
  const existing = new Set(catalog.map(key));
  const groups = Map.groupBy(findings, key);
  const today = new Date(now).toISOString().slice(0, 10);
  const records: RedemptionCode[] = [];
  for (const [id, evidence] of groups) {
    if (existing.has(id)) continue;
    const entry = evidence[0];
    if (failed.includes(entry.game) || !Object.hasOwn(officialChannels, entry.game)) continue;
    const expiry = Date.parse(entry.expiresAt ?? '');
    if (!entry.complete || !entry.reward || !entry.expiresAt || !Number.isFinite(expiry) || expiry < now + 60 * 60_000) continue;
    const published = Date.parse(entry.publishedAt ?? '');
    if (!Number.isFinite(published) || published > now || now - published > 7 * 86_400_000 || expiry <= published) continue;
    if (evidence.some(item => item.code !== entry.code || !item.complete || item.reward !== entry.reward ||
      Date.parse(item.expiresAt ?? '') !== expiry || !/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(item.source))) continue;
    const sources = [...new Set(evidence.map(item => item.source))].sort();
    records.push({
      game: entry.game,
      code: entry.code,
      rewards: [new Intl.NumberFormat('pt-BR').format(entry.reward) + ' ' + labels[entry.game]],
      sources: sources.map(url => ({ title: 'Anúncio no canal oficial do jogo', url, type: 'oficial' })),
      publishedOn: new Date(published).toISOString().slice(0, 10),
      verifiedOn: today,
      expiresAt: entry.expiresAt,
    });
  }
  return validateCodes([...catalog, ...records.sort((a, b) => key(a).localeCompare(key(b)))], now);
}
