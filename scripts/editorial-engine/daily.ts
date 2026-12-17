import { readFile } from 'node:fs/promises';
import { officialChannels } from '../redemption-sources';
import { readYoutubeSnapshot } from '../editorial-intelligence/youtube-snapshot';

export const markets = ['BR', 'US', 'ES', 'MX', 'AR'] as const;
const aliases = {
  "silver-palace": ["silver palace"],
  'genshin-impact': ['genshin impact', 'genshin'],
  'honkai-star-rail': ['honkai star rail', 'star rail'],
  'zenless-zone-zero': ['zenless zone zero', 'zenless', 'zzz'],
  'wuthering-waves': ['wuthering waves', 'wuwa'],
  'petit-planet': ['petit planet'],
  'arknights-endfield': ['arknights endfield', 'endfield'],
} as const;
export type GameId = keyof typeof aliases;
export const normalize = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const gamesFor = (title: string) => Object.entries(aliases)
  .filter(([, terms]) => terms.some(term => (' ' + normalize(title) + ' ').includes(' ' + term + ' ')))
  .map(([id]) => id as GameId);
const gamingSignal = /\b(steam|epic games|playstation|ps5|xbox|nintendo|switch 2|minecraft|fortnite|roblox|game awards|game pass|gacha|videojuegos|videogames|game launch|mobile games|cozy games|jogos mobile|juegos para movil|free games|jogos gratis|juegos gratis|gta|grand theft auto|path of exile|resident evil|zelda|call of duty|elder scrolls|league of legends|valorant|pokemon|counter strike)\b/;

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

const storefronts = [
  {publisher:"Elementa", kind:"news", url:"https://silverpalace.elementagames.com/en-us/"},
  {publisher:'Steam', kind:'releases', url:'https://store.steampowered.com/explore/upcoming/'},
  {publisher:'Steamworks', kind:'events', url:'https://partner.steamgames.com/doc/marketing/upcoming_events'},
  {publisher:'Epic Games Store', kind:'free-games', url:'https://store.epicgames.com/en-US/free-games'},
  {publisher:'Nintendo', kind:'releases', url:'https://www.nintendo.com/us/store/games/coming-soon/'},
  {publisher:'PlayStation', kind:'news', url:'https://blog.playstation.com/feed/'},
  {publisher:'Xbox Wire', kind:'news', url:'https://news.xbox.com/en-us/feed/'},
  {publisher:'The Game Awards', kind:'events', url:'https://thegameawards.com/news'},
  {publisher:'The Game Awards · YouTube', kind:'events', url:'https://www.youtube.com/feeds/videos.xml?channel_id=UCqDS7KWjAPKv-7ZSlro9OiQ'},
] as const;

export async function monitorStorefronts(get = fetch) {
  return Promise.all(storefronts.map(async source=>{
    try {
      const response=await get(source.url,{redirect:'manual',signal:AbortSignal.timeout(12_000)});
      const document=response.ok?await response.text():'';
      const titles=[...new Set([...document.matchAll(/<(?:title|h[1-3])\b[^>]*>([^<>]{3,180})<\/(?:title|h[1-3])>/gi)]
        .map(match=>match[1].trim()).filter(Boolean))].slice(0,12);
      return {...source,status:response.status,titles};
    } catch { return {...source,status:'indisponível',titles:[]}; }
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
  if (url.hostname === 'silverpalace.elementagames.com' && /\/newsDetail$/i.test(url.pathname)) {
    const id = url.searchParams.get('id');
    if (id && /^\d+$/.test(id)) return url.hostname + ':news:' + id;
  }
  const news = url.pathname.match(/\/news(?:\/detail)?\/(\d+)\/?$/)?.[1] ?? url.searchParams.get('detail');
  if (news) return url.hostname + ':news:' + news;
  return url.hostname + url.pathname.replace(/\/$/, '');
}

export async function discoverVideos(path: string | undefined, now: Date, used: Set<string>) {
  if (!path) return { status: 'sem snapshot', items: [], petitPlanetCodes: [] };
  let snapshot;
  try { snapshot = readYoutubeSnapshot(JSON.parse(await readFile(path,'utf8')), now); }
  catch { return { status: 'snapshot indisponível', items: [], petitPlanetCodes: [] }; }
  if (!snapshot) return { status: 'snapshot vencido ou inválido', items: [], petitPlanetCodes: [] };
  const items = snapshot.announcements.flatMap(video => {
    const age = now.getTime() - Date.parse(video.publishedAt);
    if (!Object.hasOwn(officialChannels, video.game) || age < 0 || age > 7 * 86_400_000 || used.has('youtube:' + video.id)) return [];
    return [{ game: video.game, title: video.title, kind: classify(video.title), source: 'https://www.youtube.com/watch?v=' + video.id }];
  });
  const petitPlanetCodes = snapshot.petitPlanetCodes.filter(candidate => snapshot.announcements.some(video =>
    video.game === 'petit-planet' && video.id === candidate.videoId &&
    now.getTime() - Date.parse(video.publishedAt) >= 0 && now.getTime() - Date.parse(video.publishedAt) <= 7 * 86_400_000))
    .map(candidate => ({ code: candidate.code, status: 'em verificação', source: 'https://www.youtube.com/watch?v=' + candidate.videoId }));
  return { status: 'snapshot validado', items, petitPlanetCodes };
}
