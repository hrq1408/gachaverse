import { z } from 'zod';
import { games } from '../../content/catalog';

const https = z.url({ protocol: /^https$/ }).refine(value => {
  const { username, password } = new URL(value);
  return !username && !password;
});

const gameSlugs = games.map(game => game.slug) as [string, ...string[]];
export const offerLocales = ['pt-BR', 'en', 'es'] as const;
export type OfferLocale = typeof offerLocales[number];

const schema = z.object({
  id: z.string().regex(/^[a-z0-9-]{1,40}$/),
  title: z.string().trim().min(1),
  partner: z.string().trim().min(1),
  description: z.string().trim().min(1),
  url: https,
  relationship: z.enum(['afiliado', 'parceria']),
  category: z.enum(['produto', 'recarga']),
  game: z.enum(gameSlugs).optional(),
  locales: z.array(z.enum(offerLocales)).min(1).optional(),
  authorizationUrl: https.optional(),
  approved: z.boolean(),
}).strict()
  .refine(offer => offer.category !== 'recarga' || !!offer.authorizationUrl, 'Recarga exige comprovação do publicador')
  .refine(offer => offer.category !== 'recarga' || !!offer.game, 'Recarga precisa indicar o jogo');

export type PartnerOffer = z.infer<typeof schema>;

export function visibleOffers(enabled: boolean, entries: unknown) {
  if (!enabled) return [];
  const offers = z.array(schema).parse(entries);
  if (new Set(offers.map(offer => offer.id)).size !== offers.length) throw new Error('Oferta duplicada');
  return offers.filter(offer => offer.approved);
}

/** Lê a variável PARTNER_OFFERS do build. Vazia vira lista vazia; JSON inválido interrompe o build. */
export function readOfferConfig(raw: string | undefined): unknown {
  if (!raw?.trim()) return [];
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error('PARTNER_OFFERS precisa ser um JSON válido com a lista de ofertas.');
  }
}

/** Ofertas de um jogo (ou gerais, sem jogo) liberadas para o idioma. Sem `locales`, a oferta vale só para pt-BR. */
export function offersFor(offers: PartnerOffer[], { game, locale }: { game?: string; locale: OfferLocale }) {
  return offers.filter(offer => offer.game === game && (offer.locales ?? ['pt-BR']).includes(locale));
}

const enabled = process.env.NEXT_PUBLIC_PARTNER_OFFERS_ENABLED === 'true';
export const partnerOffers = visibleOffers(enabled, enabled ? readOfferConfig(process.env.NEXT_PUBLIC_PARTNER_OFFERS) : []);
