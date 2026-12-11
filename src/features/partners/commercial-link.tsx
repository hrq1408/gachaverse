'use client';

import { readPreference, trackAction } from '@/lib/analytics';
import type { PartnerOffer } from './catalog';

export function CommercialLink({ id, relationship, url, label = 'Ver no site do parceiro (nova aba)', primary }: Pick<PartnerOffer, 'id' | 'relationship' | 'url'> & {
  label?: string; primary?: boolean;
}) {
  return <a className={primary ? 'button primary' : 'button secondary'} href={url} rel="sponsored nofollow noopener" target="_blank" onClick={() => {
    if (readPreference() === 'accepted') trackAction('commercial_offer_click', { offer_id: id, relationship });
  }}>{label}</a>;
}
