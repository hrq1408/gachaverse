import { z } from 'zod';
import { extractDescription, officialChannels, type OfficialVideo } from '../redemption-sources';

const channelGames = Object.keys(officialChannels).filter(id => id !== "silver-palace") as [OfficialVideo['game'], ...OfficialVideo['game'][]];
const game = z.enum(channelGames);
const snapshotLimit = 60;
const video = z.object({ game, id: z.string().regex(/^[\w-]{11}$/), title: z.string().max(200),
  publishedAt: z.iso.datetime({ offset: true }) }).strict();
const schema = z.object({
  version: z.literal(1), collectedAt: z.iso.datetime(),
  videos: z.array(video).max(snapshotLimit), petitPlanetCodes: z.array(z.object({
    code: z.string().regex(/^[A-Za-z0-9]{4,40}$/), videoId: z.string().regex(/^[\w-]{11}$/),
  }).strict()).max(snapshotLimit).optional(), unavailableGames: z.array(game).max(channelGames.length),
}).strict();

export function publicYoutubeSnapshot(announcements: OfficialVideo[], unavailableGames: OfficialVideo['game'][], now: Date) {
  const videos = [...new Map(announcements.filter(item => video.safeParse({
    game: item.game, id: item.id, title: item.title, publishedAt: item.publishedAt,
  }).success).map(({ game, id, title, publishedAt }) => [game + '/' + id, { game, id, title, publishedAt }])).values()];
  const byGame = Math.floor(snapshotLimit / channelGames.length);
  const latest = channelGames.flatMap(id => videos.filter(item => item.game === id)
    .sort((a,b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)).slice(0,byGame));
  const petitPlanetIds = new Set(latest.filter(item => item.game === 'petit-planet').map(item => item.id));
  const candidates = announcements.filter(item => item.game === 'petit-planet' && petitPlanetIds.has(item.id))
    .flatMap(item => extractDescription(item.description, 'petit-planet', item.id)
      .map(({ code }) => ({ code: code.toUpperCase(), videoId: item.id })));
  const petitPlanetCodes = [...new Map(candidates.map(item => [item.code, item])).values()].slice(0, snapshotLimit);
  return schema.parse({ version: 1, collectedAt: now.toISOString(), videos: latest, unavailableGames: unavailableGames.filter(id => channelGames.includes(id)), petitPlanetCodes });
}

export function readYoutubeSnapshot(data: unknown, now: Date) {
  const result = schema.safeParse(data);
  if (!result.success) return null;
  const age = now.getTime() - Date.parse(result.data.collectedAt);
  if (age < 0 || age > 48 * 3_600_000) return null;
  return { announcements: result.data.videos.map(item => ({ ...item, description: '' })),
    petitPlanetCodes: (result.data.petitPlanetCodes ?? []).filter(candidate => result.data.videos.some(
      video => video.game === 'petit-planet' && video.id === candidate.videoId)),
    failures: result.data.unavailableGames, collectedAt: result.data.collectedAt };
}
