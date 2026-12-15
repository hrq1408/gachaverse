import { type Evidence, type OfficialVideo } from './redemption-sources';

// Specific publisher announcements whose authorship was checked editorially.
const notices = [
  ['honkai-star-rail', 'https://www.hoyolab.com/article/47758481'],
  ['arknights-endfield', 'https://endfield.gryphline.com/en-us/news/3838'],
] as const;

const publisherPaths: Record<OfficialVideo['game'], RegExp> = {
  'silver-palace': /^https:\/\/silverpalace\.elementagames\.com\/(?:en-us|es-es)\/newsDetail\?id=\d+$/,
  'honkai-star-rail': /^https:\/\/hsr\.hoyoverse\.com\/(?:en-us|es-es|pt-pt)\/news\/\d+\/?$/,
  'genshin-impact': /^https:\/\/genshin\.hoyoverse\.com\/(?:en|es|pt)\/news\/detail\/\d+\/?$/,
  'zenless-zone-zero': /^https:\/\/zenless\.hoyoverse\.com\/(?:en-us|es-es|pt-pt)\/news\/\d+\/?$/,
  'wuthering-waves': /^https:\/\/wutheringwaves\.kurogames\.com\/(?:en|es|pt)\/main\/news\/detail\/\d+\/?$/,
  'petit-planet': /^https:\/\/planet\.hoyoverse\.com\/(?:en-us|es-es|pt-pt)\/news\?detail=\d+$/,
  'arknights-endfield': /^https:\/\/endfield\.gryphline\.com\/(?:en-us|es-es|pt-br)\/news\/\d+\/?$/,
};

export function isOfficialNotice(game: OfficialVideo['game'], url: string) {
  return publisherPaths[game].test(url) || notices.some(([slug, source]) => slug === game && source === url);
}

export function noticeTargets(videos: OfficialVideo[]) {
  const result = new Map<string, OfficialVideo['game']>();
  for (const video of videos) {
    for (const [url] of video.description.matchAll(/https:\/\/[^\s<>")\]]+/g)) {
      if ([...result.values()].filter(game => game === video.game).length >= 2) break;
      if (isOfficialNotice(video.game, url)) result.set(url, video.game);
    }
  }
  for (const [game, url] of notices) result.set(url, game);
  return result;
}

export async function scanNotices(videos: OfficialVideo[]) {
  const evidence: Evidence[] = [];
  const failures: string[] = [];
  await Promise.all([...noticeTargets(videos)].map(async ([source, game]) => {
    try {
      const response = await fetch(source, { redirect: 'error', signal: AbortSignal.timeout(8000) });
      if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) throw new Error('Comunicado indisponível');
      const reader = response.body?.getReader();
      if (!reader) throw new Error('Corpo indisponível');
      const decoder = new TextDecoder();
      let bytes = 0;
      let html = '';
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          bytes += value.byteLength;
          if (bytes > 1_500_000) throw new Error('Comunicado excede o limite');
          html += decoder.decode(value, { stream: true });
        }
        html += decoder.decode();
      } finally {
        await reader.cancel();
      }
      const markup = /<article\b[^>]*>([\s\S]*?)<\/article>/i.exec(html)?.[1] ??
        /<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(html)?.[1];
      if (!markup) throw new Error('Texto editorial indisponível no HTML');
      const visible = markup.replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi, '').replace(/<[^>]+>/g, ' ');
      for (const [, code] of visible.matchAll(/(?:redemption code|redeem code|gift code|c[oó]digo de (?:canje|resgate))\s*[:：]\s*([A-Z0-9]{4,40})\b/gi)) {
        evidence.push({ game, code, source });
      }
    } catch { failures.push(source); }
  }));
  return { evidence, failures };
}
