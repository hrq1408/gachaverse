'use client';

import { useEffect, useState } from 'react';
import { readPreference, trackAction } from '@/lib/analytics';
import type { PartnerOffer } from './catalog';

export function CommercialLink({ id, relationship, url, label = 'Ver no site do parceiro (nova aba)', primary, expiresAt }: Pick<PartnerOffer, 'id' | 'relationship' | 'url'> & {
  label?: string; primary?: boolean; expiresAt?: string;
}) {
  const [expired, setExpired] = useState(false);
  useEffect(() => {
    if (!expiresAt) return;
    const refresh = () => setExpired(Date.now() >= Date.parse(expiresAt));
    const timer = window.setInterval(refresh, 1000);
    window.addEventListener('focus', refresh);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, [expiresAt]);
  if (expired) return null;
  return <a className={primary ? 'button primary' : 'button secondary'} href={url} rel="sponsored nofollow noopener" target="_blank" onClick={event => {
    if (expiresAt && Date.now() >= Date.parse(expiresAt)) { event.preventDefault(); return; }
    if (readPreference() === 'accepted') trackAction('commercial_offer_click', { offer_id: id, relationship });
  }}>{label}</a>;
}
