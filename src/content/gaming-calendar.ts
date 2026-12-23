import { silverPalaceWelcomeMail, silverPalaceWelcomeSource } from './silver-palace';
import { z } from 'zod';
import { officialEditorialUrl } from '@/lib/gaming-editorial';

const base = z.object({
  article: z.string().regex(/^[a-z0-9-]+$/), title: z.string().min(1), platform: z.string().min(1),
  source: z.url().refine(officialEditorialUrl), startsAt: z.union([z.iso.date(), z.iso.datetime({offset:true})]),
  verifiedOn: z.iso.date().optional(),
  genre: z.enum(['action','rpg','simulation']).optional(),
  access: z.enum(['free','paid']).optional(),
  precision: z.enum(['month','year']).optional(),
  endsAt: z.union([z.iso.date(),z.iso.datetime({offset:true})]).optional(),
});

export const accessKinds = ['permanent','keep','demo','weekend','trial'] as const;
export const freeGameSchema = base.extend({ kind:z.enum(accessKinds), stores:z.record(z.string(), z.url().refine(officialEditorialUrl)).optional() }).strict()
  .refine(row=> !row.endsAt || Date.parse(row.endsAt)>Date.parse(row.startsAt))
  .refine(row=>['keep','weekend','trial'].includes(row.kind) ? !!row.endsAt : row.kind !== 'permanent' || !row.endsAt);

const dates = [
  { article:'fortnite-festival-invernal-2026-presentes', title:'Fortnite · Winterfest 2026', platform:'Fortnite',
    source:'https://www.fortnite.com/news/fortnite-winterfest-2026-theres-snow-place-like-home',
    startsAt:'2026-12-17', endsAt:'2027-01-08', kind:'event', verifiedOn:'2026-12-23' },
  ...silverPalaceWelcomeMail.map(mail => ({
    article: 'silver-palace-30-invocacoes-boas-vindas', title: 'Silver Palace · 10 ' + mail.ticket, platform: 'Silver Palace',
    source: silverPalaceWelcomeSource, startsAt: mail.date, kind: 'event', verifiedOn: '2026-12-15',
  })),
  { article:'zenless-zone-zero-3-4-pre-download', title:'Zenless Zone Zero · Operation Maximum Decibels', platform:'Zenless Zone Zero',
    source:'https://zenless.hoyoverse.com/en-us/news/168415', startsAt:'2026-12-23', endsAt:'2027-01-12', kind:'event', verifiedOn:'2026-12-22' },
  { article:'zenless-zone-zero-unbelievable-heart', title:'Zenless Zone Zero · Unbelievable Heart!', platform:'Zenless Zone Zero',
    source:'https://zenless.hoyoverse.com/en-us/news/168282', startsAt:'2026-12-16', endsAt:'2027-01-04', kind:'event', verifiedOn:'2026-12-15' },
  { article:'arknights-endfield-versao-2-0-o-que-muda', title:'Arknights: Endfield · RISE! MEGA ARENA!', platform:'Arknights: Endfield',
    source:'https://endfield.gryphline.com/en-us/news/0740', startsAt:'2026-12-16', kind:'event', verifiedOn:'2026-12-15' },
  { article:'arknights-endfield-versao-2-0-o-que-muda', title:'Arknights: Endfield · Lucky Carrot’s Games of Wonder', platform:'Arknights: Endfield',
    source:'https://endfield.gryphline.com/en-us/news/0740', startsAt:'2026-12-16', kind:'event', verifiedOn:'2026-12-15' },
  { article:'silver-palace-guia-lancamento', title:'Silver Palace', platform:'PC · PS5 · iOS · Android',
    source:'https://silverpalace.elementagames.com/ko-kr/newsDetail?id=244', startsAt:'2026-12-14T11:00:00+08:00', kind:'release', verifiedOn:'2026-12-15' },
  { article:'the-game-awards-2026-anuncios-trailers', title:'Ananta', platform:'Multiplatform',
    source:'https://netease.gcs-web.com/static-files/4ce9997f-f8b2-4df7-a71e-a754261a5fb4', startsAt:'2027-01-15', kind:'release', verifiedOn:'2026-12-15' },
  { article:'arknights-endfield-versao-2-0-o-que-muda', title:'Arknights: Endfield · Workers’ Guards: Roll Call', platform:'Arknights: Endfield',
    source:'https://endfield.gryphline.com/en-us/news/0740', startsAt:'2026-12-16', kind:'event', access:'free' },
  { article:'the-game-awards-2026-anuncios-trailers', title:'Metro 2039', platform:'Steam · Epic Games Store · PS5 · Xbox Series',
    source:'https://blog.playstation.com/2026/09/03/metro-2039-launches-february-4-2027-ps5-pro-gameplay-revealed',
    startsAt:'2027-02-04', kind:'release', genre:'action', access:'paid' },
  { article:'the-game-awards-2026-anuncios-trailers', title:'EXODUS', platform:'PS5',
    source:'https://blog.playstation.com/2026/08/25/gamescom-opening-night-live-highlights-19-games-coming-to-playstation/',
    startsAt:'2027-04-07', kind:'release', genre:'rpg', access:'paid' },
  { article:'honkai-star-rail-final-fantasy-vii-tifa', title:'Final Fantasy VII Revelation', platform:'Steam · Epic Games Store · PS5 · Xbox Series · Nintendo Switch 2',
    source:'https://press.na.square-enix.com/THE-GAME-AWARDS-2026-NEW-FINAL-FANTASY-VII-REVELATION-TRAILER-AND-COLL',
    startsAt:'2027-04-08', kind:'release', genre:'rpg', access:'paid' },
  { article:'the-game-awards-2026-anuncios-trailers', title:'The Witcher IV', platform:'PS5',
    source:'https://blog.playstation.com/2026/12/10/the-game-awards-2026-highlights-27-games-coming-to-playstation/',
    startsAt:'2028-01-01', precision:'year', kind:'release', genre:'rpg' },
  { article:'the-game-awards-2026-anuncios-trailers', title:'Marvel Rivals · The Emperor Returns', platform:'Marvel Rivals',
    source:'https://thewaltdisneycompany.com/news/game-awards-kingdom-hearts-star-wars/', startsAt:'2027-01-08', kind:'update', genre:'action', access:'free' },
  { article:'minecraft-deep-freeze-guia-iniciantes',title:'Minecraft · Deep Freeze',platform:'Minecraft',
    source:'https://www.minecraft.net/en-us/article/deep-freeze-official-release-date',startsAt:'2026-12-08',kind:'release' },
  { article:'warframe-tau-atualizacao',title:'Warframe · Tau',platform:'Warframe',
    source:'https://www.warframe.com/en/news/devstream199',startsAt:'2026-12-09',kind:'release' },
  { article:'steam-lancamentos-promocoes-dezembro-2026',title:'Citystate Metropolis',platform:'Steam · Early Access',
    source:'https://store.steampowered.com/news/app/2828020/view/684145170657051127',startsAt:'2026-12-10',kind:'release' },
  { article:'steam-lancamentos-promocoes-dezembro-2026',title:'STAGE TOUR',platform:'Steam',
    source:'https://store.steampowered.com/app/4452700/STAGE_TOUR/',startsAt:'2026-12-10',kind:'release' },
  { article:'the-game-awards-2026',title:'The Game Awards 2026',platform:'The Game Awards',
    source:'https://thegameawards.com/watch',startsAt:'2026-12-10T19:30:00-05:00',kind:'event' },
  { article:'path-of-exile-2-lancamento-gratis',title:'Path of Exile 2 · 1.0',platform:'PC · Mac · PS5 · Xbox Series',
    source:'https://store.steampowered.com/news/app/2694490/view/698783137904199598',startsAt:'2026-12-11T11:00:00-08:00',kind:'release' },
  { article:'steam-lancamentos-promocoes-dezembro-2026',title:'Steam Winter Sale',platform:'Steam',
    source:'https://partner.steamgames.com/doc/marketing/upcoming_events/2026_winter_sale',
    startsAt:'2026-12-17T10:00:00-08:00',endsAt:'2027-01-04T10:00:00-08:00',kind:'sale' },
];

export const gamingCalendar = z.array(base.extend({kind:z.enum(['event','release','sale','update'])}).strict()
  .refine(row=>!row.endsAt || Date.parse(row.endsAt)>Date.parse(row.startsAt))).parse(dates);
export const freeGameCalendar = z.array(freeGameSchema).parse([
  { article:'epic-jogos-gratuitos-semana-2026-12-07', title:'Skull and Bones Deluxe Edition', platform:'Epic Games Store',
    source:'https://store.epicgames.com/p/skull-and-bones--deluxe-edition', startsAt:'2026-12-10T16:00:00Z', endsAt:'2026-12-17T16:00:00Z', verifiedOn:'2026-12-11', kind:'keep' },
  { article:'the-game-awards-2026-anuncios-trailers', title:'Arknights: Endfield', platform:'Steam · Epic Games Store',
    stores:{Steam:'https://store.steampowered.com/app/4732690/'},
    source:'https://store.epicgames.com/p/arknightsendfield-f0f167', startsAt:'2026-12-11', verifiedOn:'2026-12-11', kind:'permanent' },
  { article:'warframe-tau-atualizacao', title:'Warframe', platform:'Steam',
    source:'https://store.steampowered.com/app/230410/Warframe', startsAt:'2026-12-11', verifiedOn:'2026-12-11', kind:'permanent' },
  { article:'fortnite-infinite-como-funciona-sequencia', title:'Fortnite', platform:'PlayStation · Xbox',
    source:'https://www.playstation.com/en-us/games/fortnite/', startsAt:'2026-12-11', verifiedOn:'2026-12-11', kind:'permanent',
    stores:{Xbox:'https://www.xbox.com/en-US/games/store/fortnite/BT5P2X999VH2'} },
  { article:'the-game-awards-2026-anuncios-trailers', title:'Pokémon UNITE', platform:'Nintendo Switch',
    source:'https://www.nintendo.com/us/store/products/pokemon-unite-switch/', startsAt:'2026-12-11', verifiedOn:'2026-12-11', kind:'permanent' },
  { article:'steam-lancamentos-promocoes-dezembro-2026', title:'Ember and Blade Demo', platform:'Steam',
    source:'https://store.steampowered.com/app/3758770/', startsAt:'2026-12-11', verifiedOn:'2026-12-11', kind:'demo' },
  { article:'marathon-symbiosis-acesso-aberto',title:'Marathon · Open Play Week',platform:'Steam · PS5 · Xbox Series',
    source:'https://www.bungie.net/7/en-us/News/Article/symbiosis_open_play_week_crew_up',
    startsAt:'2026-12-08',endsAt:'2026-12-15',kind:'trial' },
  { article:'epic-jogos-gratuitos-semana-2026-12-07',title:'Strange Antiquities',platform:'Epic Games Store',
    source:'https://store.epicgames.com/en-US/free-games',startsAt:'2026-12-03T16:00:00Z',endsAt:'2026-12-10T16:00:00Z',kind:'keep' },
  { ...gamingCalendar.find(row=>row.title==='Path of Exile 2 · 1.0')!, kind:'permanent' },
]);
