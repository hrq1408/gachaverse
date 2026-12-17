export const gamingDesks = {
  tendencias: { tool: 'trends', 'pt-BR': ['Em alta', 'Assuntos e guias em destaque no GachaVerse.'],
    en: ['Trending', 'Gaming topics and guides in the spotlight.'],
    es: ['Tendencias', 'Temas y guías de videojuegos destacados.'] },
  noticias: { tool: 'news', 'pt-BR': ['Notícias', 'Notícias de videogames, atualizações e anúncios confirmados pelas produtoras.'],
    en: ['News', 'Gaming news, updates and announcements confirmed by publishers.'],
    es: ['Noticias', 'Noticias, actualizaciones y anuncios confirmados por las editoras.'] },
  'jogos-gratuitos': { tool: 'freeGames', 'pt-BR': ['Jogos gratuitos', 'Jogos grátis para manter, free-to-play, demos e períodos de teste.'],
    en: ['Free games', 'Free-to-keep offers, free-to-play games, demos and timed trials.'],
    es: ['Juegos gratis', 'Juegos gratuitos para conservar, free-to-play, demos y pruebas temporales.'] },
  lancamentos: { tool: 'releases', 'pt-BR': ['Calendário de lançamentos', 'Datas de jogos, atualizações e eventos de loja anunciados oficialmente.'],
    en: ['Release calendar', 'Confirmed dates for game releases, updates and store events.'],
    es: ['Calendario de lanzamientos', 'Fechas confirmadas de estrenos, actualizaciones y eventos de tiendas.'] },
  eventos: { tool: 'events', 'pt-BR': ['Eventos', 'Horários e canais oficiais de premiações, apresentações e eventos gamer.'],
    en: ['Events', 'Times and official streams for awards, showcases and gaming events.'],
    es: ['Eventos', 'Horarios y canales oficiales de premios, presentaciones y eventos de videojuegos.'] },
} as const;

export type GamingCategory = keyof typeof gamingDesks;
export const gamingCategories = Object.keys(gamingDesks) as GamingCategory[];
export const isGamingCategory = (value: string): value is GamingCategory => Object.hasOwn(gamingDesks,value);

const officialHosts = new Set([
  'netease.gcs-web.com','silverpalace.elementagames.com','www.elementagames.com','www.hoyolab.com','www.hoyoverse.com','support.hoyoverse.com','planet.hoyoverse.com','genshin.hoyoverse.com','zenless.hoyoverse.com',
  'wutheringwaves.kurogames.com','hsr.hoyoverse.com','discord.com','support.discord.com','www.youtube.com',
  'store.steampowered.com','steamcommunity.com','partner.steamgames.com','store.epicgames.com','www.epicgames.com',
  'www.nintendo.com','www.nintendo.co.jp','www.playstation.com','blog.playstation.com','www.xbox.com','news.xbox.com',
  'thegameawards.com','www.thegameawards.com','press.na.square-enix.com','thewaltdisneycompany.com','pathofexile2.com','www.pathofexile.com','www.pathofexile2.com',
  'www.bungie.net','press.bungie.com','www.warframe.com','forums.warframe.com','www.minecraft.net','help.minecraft.net','www.microsoft.com',
  'www.rockstargames.com','www.marvelrivals.com','endfield.gryphline.com','store.playstation.com','www.roblox.com','www.fortnite.com','communities.epicgames.com',
]);

export function secureEditorialUrl(raw: string) {
  if (!URL.canParse(raw)) return false;
  const url = new URL(raw);
  return url.protocol === 'https:' && !url.username && !url.password && !url.port &&
    !url.hostname.endsWith('.') && /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(url.hostname) &&
    !/^\d+\.\d+\.\d+\.\d+$/.test(url.hostname) &&
    !/\.(?:localhost|test|invalid|local|internal)$/.test(url.hostname);
}

export function officialEditorialUrl(raw: string) {
  return secureEditorialUrl(raw) && officialHosts.has(new URL(raw).hostname);
}
