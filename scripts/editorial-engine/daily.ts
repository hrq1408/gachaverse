import { readFile } from 'node:fs/promises';
import { officialChannels } from '../redemption-sources';
import { readYoutubeSnapshot } from '../editorial-intelligence/youtube-snapshot';

export const markets = ['BR', 'US', 'ES'] as const;
const aliases = {
  'genshin-impact': ['genshin impact', 'genshin'],
  'honkai-star-rail': ['honkai star rail', 'star rail'],
  'zenless-zone-zero': ['zenless zone zero', 'zenless', 'zzz'],
  'wuthering-waves': ['wuthering waves', 'wuwa'],
  'petit-planet': ['petit planet'],
} as const;
export type GameId = keyof typeof aliases;
export const normalize = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const gamesFor = (title: string) => Object.entries(aliases)
  .filter(([, terms]) => terms.some(term => (' ' + normalize(title) + ' ').includes(' ' + term + ' ')))
  .map(([id]) => id as GameId);
const gamingSignal = /\b(steam|epic games|playstation|xbox|nintendo|minecraft|fortnite|roblox|game awards|game pass|gacha|videojuegos|videogames)\b/;

const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
export function gamingTrends(xml: string) {
  if (!/<rss(?:\s|>)/i.test(xml) || !/<channel(?:\s|>)/i.test(xml) || !/<\/rss>\s*$/i.test(xml)) {
    throw new Error('Resposta inválida do RSS Google Trends.');
  }
  const items = new Map<string, { title: string; games: GameId[] }>();
  for (const match of xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)) {
    const raw = match[1].match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim();
    if (!raw) continue;
    const cdata = raw.match(/^<!\[CDATA\[([\s\S]*)\]\]>$/);
    const title = (cdata ? cdata[1] : raw.replace(/&([a-z]+);/gi, (token, key) => entities[key] ?? token)).trim();
    const games = gamesFor(title);
    const key = normalize(title);
    if (title.length <= 160 && (games.length || gamingSignal.test(key))) items.set(key, { title, games });
  }
  return [...items.values()];
}

export async function collectTrends(get = fetch) {
  return Promise.all(markets.map(async country => {
    try {
      const r = await get('https://trends.google.com/trending/rss?geo=' + country,
        { redirect: 'error', signal: AbortSignal.timeout(12_000) });
      if (!r.ok) return { country, status: r.status, items: [] };
      return { country, status: r.status, items: gamingTrends(await r.text()) };
    } catch { return { country, status: 'indisponível', items: [] }; }
  }));
}

export function classify(title: string) {
  const text = normalize(title);
  if (/\b(codes?|codigos?|redeem|redemption|canje|resgate)\b/.test(text)) return 'codigo';
  if (/\b(banners?|wishes|convene|signal search|starsea call|gachapon)\b/.test(text)) return 'banner';
  if (/\b(free to play|free launch|lancamento gratuito|gratis para jogar|juego gratuito)\b/.test(text)) return 'lancamento-gratuito';
  if (/\b(events?|eventos?|quests?|giveaway|livestream|special program)\b/.test(text)) return 'evento';
  return 'noticia';
}

export function sourceKey(raw: string) {
  const url = new URL(raw);
  if (['youtube.com', 'www.youtube.com', 'youtu.be'].includes(url.hostname)) {
    const id = url.searchParams.get('v') ?? url.pathname.split('/').filter(Boolean).at(-1);
    if (id && /^[\w-]{11}$/.test(id)) return 'youtube:' + id;
  }
  const article = url.pathname.match(/^\/article\/(\d+)\/?$/);
  if (url.hostname === 'www.hoyolab.com' && article) return 'hoyolab:' + article[1];
  const news = url.pathname.match(/\/news(?:\/detail)?\/(\d+)\/?$/)?.[1] ?? url.searchParams.get('detail');
  if (news) return url.hostname + ':news:' + news;
  return url.hostname + url.pathname.replace(/\/$/, '');
}

export async function discoverVideos(path: string | undefined, now: Date, used: Set<string>) {
  if (!path) return { status: 'sem snapshot', items: [] };
  let snapshot;
  try { snapshot = readYoutubeSnapshot(JSON.parse(await readFile(path,'utf8')), now); }
  catch { return { status: 'snapshot indisponível', items: [] }; }
  if (!snapshot) return { status: 'snapshot vencido ou inválido', items: [] };
  const items = snapshot.announcements.flatMap(video => {
    const age = now.getTime() - Date.parse(video.publishedAt);
    if (!Object.hasOwn(officialChannels, video.game) || age < 0 || age > 7 * 86_400_000 || used.has('youtube:' + video.id)) return [];
    return [{ game: video.game, title: video.title, kind: classify(video.title), source: 'https://www.youtube.com/watch?v=' + video.id }];
  });
  return { status: 'snapshot validado', items };
}
