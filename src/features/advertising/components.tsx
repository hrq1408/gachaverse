import type { ReactNode } from 'react';
import type { Locale } from '@/i18n/locales';
import { AdsterraGate } from './adsterra-gate';
import { AdsterraSlot } from './adsterra-slot';
export { AdPlaceholder } from './placeholder';
import { adProvider, advertisingPolicy, eligible, isAdsterraPlacement, placements, type Placement } from './config';

// Manual placements have their own release decision and integration.
const manualAdsReleased = false;

export function AdProvider({ placement, children }: { placement: Placement; children: ReactNode }) {
  if (adProvider === 'adsterra') {
    return isAdsterraPlacement(placement)
      ? <AdsterraGate>{children}</AdsterraGate> : null;
  }
  return adProvider === 'adsense' && manualAdsReleased && eligible(advertisingPolicy, placements[placement].unit) ? children : null;
}
export function AdSlot({ placement, locale = 'pt-BR' }: { placement: Placement; locale?: Locale }) {
  if (adProvider !== 'adsterra' || !isAdsterraPlacement(placement)) return null;
  return <AdProvider placement={placement}><AdsterraSlot placement={placement} locale={locale} /></AdProvider>;
}
