import Link from 'next/link';
import { offersFor, partnerOffers, type OfferLocale, type PartnerOffer } from './catalog';
import { CommercialLink } from './commercial-link';
import { toolPath } from '@/i18n/tools';

const messages = {
  'pt-BR': { heading: 'Ofertas de parceiros', affiliate: 'Link de afiliado', partner: 'Parceria comercial', disclosure: 'O GachaVerse pode receber comissão por compras feitas por este link.', view: 'Ver no parceiro (nova aba)', source: 'Conferir condições', policy: 'Como funcionam as parcerias' },
  en: { heading: 'Partner offers', affiliate: 'Affiliate link', partner: 'Commercial partnership', disclosure: 'GachaVerse may earn a commission on purchases through this link.', view: 'View at partner (new tab)', source: 'Check terms', policy: 'How partnerships work' },
  es: { heading: 'Ofertas de socios', affiliate: 'Enlace de afiliado', partner: 'Alianza comercial', disclosure: 'GachaVerse puede recibir una comisión por compras hechas con este enlace.', view: 'Ver en el socio (nueva pestaña)', source: 'Consultar condiciones', policy: 'Cómo funcionan las alianzas' },
} as const;

export function PartnerOfferCard({ offer, locale }: { offer: PartnerOffer; locale: OfferLocale }) {
  const c = messages[locale];
  return <article className="panel">
    <p className="eyebrow">{offer.relationship === 'afiliado' ? c.affiliate : c.partner}</p>
    <h3>{offer.title}</h3>
    <p>{offer.partner} · {offer.description}</p>
    {offer.relationship === 'afiliado' && <p>{c.disclosure}</p>}
    <p><CommercialLink id={offer.id} relationship={offer.relationship} url={offer.url} label={c.view} expiresAt={offer.terms?.expiresAt} /></p>
    {offer.terms && <p><a href={offer.terms.sourceUrl}>{c.source}</a></p>}
  </article>;
}

export function PartnerOffers({ locale, games }: { locale: OfferLocale; games?: readonly string[] }) {
  const offers = games
    ? [...new Set(games)].flatMap(game => offersFor(partnerOffers, { game, locale })).filter(offer => offer.category === 'produto')
    : offersFor(partnerOffers, { locale });
  if (!offers.length) return null;
  const c = messages[locale];
  return <section aria-label={c.heading}>
    <div className="section-heading"><h2>{c.heading}</h2><Link href={toolPath('advertising', locale)}>{c.policy}</Link></div>
    <div className="editorial-grid">{offers.map(offer => <PartnerOfferCard key={offer.id} offer={offer} locale={locale} />)}</div>
  </section>;
}

const topUpCopy = {
  'pt-BR': { heading: 'Recarregar', affiliate: 'Link de afiliado', partnership: 'Parceria comercial',
    note: 'O GachaVerse pode receber comissão se você comprar por estes links. Preço, pagamento e suporte são do parceiro.',
    button: (partner: string) => `Recarregar via ${partner} (nova aba)`, authorization: 'Autorização do publicador', policy: 'Como funcionam os afiliados' },
  en: { heading: 'Top up', affiliate: 'Affiliate link', partnership: 'Commercial partnership',
    note: 'GachaVerse may earn a commission if you buy through these links. Price, payment and support are handled by the partner.',
    button: (partner: string) => `Top up at ${partner} (new tab)`, authorization: 'Publisher authorization', policy: 'How affiliate links work' },
  es: { heading: 'Recargar', affiliate: 'Enlace de afiliado', partnership: 'Alianza comercial',
    note: 'GachaVerse puede recibir una comisión si compras con estos enlaces. El socio gestiona precio, pago y soporte.',
    button: (partner: string) => `Recargar en ${partner} (nueva pestaña)`, authorization: 'Autorización del editor', policy: 'Cómo funcionan los afiliados' },
} as const;

/** Botões de recarga de um jogo. Não aparece nada enquanto PARTNER_OFFERS_ENABLED não estiver ligado. */
export function GameTopUps({ game, name, locale }: { game: string; name: string; locale: OfferLocale }) {
  const offers = offersFor(partnerOffers, { game, locale }).filter(offer => offer.category === 'recarga');
  if (!offers.length) return null;
  const c = topUpCopy[locale];
  return <section className="panel my-6" aria-labelledby={'recarga-' + game}>
    <p className="eyebrow">{offers.every(offer => offer.relationship === 'afiliado') ? c.affiliate : c.partnership}</p>
    <h2 id={'recarga-' + game}>{c.heading} {name}</h2>
    <p>{c.note}</p>
    <ul className="content-stack">{offers.map(offer => <li key={offer.id}>
      <p><strong>{offer.title}</strong> · {offer.description}</p>
      <p><CommercialLink id={offer.id} relationship={offer.relationship} url={offer.url} label={c.button(offer.partner)} expiresAt={offer.terms?.expiresAt} primary />
        {offer.authorizationUrl && <> <a href={offer.authorizationUrl}>{c.authorization}</a></>}</p>
    </li>)}</ul>
    <p><Link href={toolPath('advertising', locale)}>{c.policy}</Link></p>
  </section>;
}
