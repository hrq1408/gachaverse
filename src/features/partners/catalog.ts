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
  terms: z.object({
    productId: z.string().regex(/^[a-z0-9-]{1,80}$/),
    partnerUrl: https,
    sourceUrl: https,
    approvalUrl: https,
    regions: z.array(z.enum(['global', 'BR', 'US', 'ES', 'MX', 'AR'])).nonempty(),
    currency: z.enum(['BRL', 'USD', 'EUR', 'MXN', 'ARS']).optional(),
    approvedOn: z.iso.date(),
    verifiedOn: z.iso.date(),
    startsAt: z.iso.datetime({ offset: true }),
    expiresAt: z.iso.datetime({ offset: true }),
  }).strict().refine(terms => Date.parse(terms.startsAt) < Date.parse(terms.expiresAt) &&
    terms.approvedOn <= terms.verifiedOn && new Set(terms.regions).size === terms.regions.length &&
    (!terms.regions.includes('global') || terms.regions.length === 1), 'Validade, aprovação ou regiões inválidas').optional(),
  copy: z.partialRecord(z.enum(offerLocales), z.object({
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
  }).strict()).optional(),
}).strict()
  .refine(offer => offer.category !== 'recarga' || !!offer.authorizationUrl, 'Recarga exige comprovação do publicador')
  .refine(offer => offer.category !== 'recarga' || !!offer.game, 'Recarga precisa indicar o jogo');

export type PartnerOffer = z.infer<typeof schema>;

export function visibleOffers(enabled: boolean, entries: unknown, now = Date.now()) {
  if (!enabled) return [];
  const offers = z.array(schema).parse(entries);
  if (new Set(offers.map(offer => offer.id)).size !== offers.length) throw new Error('Oferta duplicada');
  return offers.filter(offer => {
    const terms = offer.terms;
    if (!offer.approved || !terms || terms.verifiedOn > new Date(now).toISOString().slice(0, 10)) return false;
    const hostname = new URL(offer.url).hostname;
    const partner = new URL(terms.partnerUrl).hostname;
    return (hostname === partner || hostname.endsWith('.' + partner)) &&
      Date.parse(terms.startsAt) <= now && now < Date.parse(terms.expiresAt);
  });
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
export function offersFor(offers: PartnerOffer[], { game, locale, region }: { game?: string; locale: OfferLocale; region?: "BR" | "US" | "ES" | "MX" | "AR" }) {
  return offers.filter(offer => offer.game === game && (offer.locales ?? ['pt-BR']).includes(locale) &&
    (locale === 'pt-BR' || offer.copy?.[locale]) &&
    (offer.terms?.regions.includes('global') || (region && offer.terms?.regions.includes(region))))
    .map(offer => ({ ...offer, ...offer.copy?.[locale] }));
}

const enabled = process.env.NEXT_PUBLIC_PARTNER_OFFERS_ENABLED === 'true';
export const partnerOffers = visibleOffers(enabled, enabled ? readOfferConfig(process.env.NEXT_PUBLIC_PARTNER_OFFERS) : []);
