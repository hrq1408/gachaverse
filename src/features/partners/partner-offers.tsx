import Link from 'next/link';
import { offersFor, partnerOffers, type OfferLocale, type PartnerOffer } from './catalog';
import { CommercialLink } from './commercial-link';
import { toolPath } from '@/i18n/tools';

export function PartnerOfferCard({ offer }: { offer: PartnerOffer }) {
  return <article className="panel">
    <p className="eyebrow">{offer.relationship === 'afiliado' ? 'Link de afiliado' : 'Parceria comercial'}</p>
    <h3>{offer.title}</h3>
    <p>{offer.partner} · {offer.description}</p>
    <p>{offer.relationship === 'afiliado' ? 'O GachaVerse pode receber comissão se você comprar por este link.' : 'Este espaço identifica uma relação comercial com o parceiro.'}</p>
    <p><CommercialLink id={offer.id} relationship={offer.relationship} url={offer.url} /></p>
    {offer.authorizationUrl && <p><a href={offer.authorizationUrl}>Consultar a autorização do publicador</a></p>}
  </article>;
}

export function PartnerOffers() {
  const offers = offersFor(partnerOffers, { locale: 'pt-BR' });
  if (!offers.length) return null;
  return <section aria-labelledby="partner-offers">
    <div className="section-heading"><h2 id="partner-offers">Ofertas de parceiros</h2><Link href="/publicidade-e-afiliados/">Como funcionam as parcerias</Link></div>
    <div className="editorial-grid">{offers.map(offer => <PartnerOfferCard key={offer.id} offer={offer} />)}</div>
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
      <p><CommercialLink id={offer.id} relationship={offer.relationship} url={offer.url} label={c.button(offer.partner)} primary />
        {offer.authorizationUrl && <> <a href={offer.authorizationUrl}>{c.authorization}</a></>}</p>
    </li>)}</ul>
    <p><Link href={toolPath('advertising', locale)}>{c.policy}</Link></p>
  </section>;
}
