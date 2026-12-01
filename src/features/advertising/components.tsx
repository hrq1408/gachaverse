import type { ReactNode } from 'react';
import type { Locale } from '@/i18n/locales';
import { AdsterraGate } from './adsterra-gate';
import { AdsterraSlot } from './adsterra-slot';
export { AdPlaceholder } from './placeholder';
import { adProvider, adsterraPilotPaths, advertisingPolicy, eligible, placements, type Placement } from './config';

// Manual placements have their own release decision and integration.
const manualAdsReleased = false;

export function AdProvider({ placement, articlePath, children }: { placement: Placement; articlePath?: string; children: ReactNode }) {
  if (adProvider === 'adsterra') {
    return placement === 'articleBody' && articlePath && adsterraPilotPaths.has(articlePath)
      ? <AdsterraGate>{children}</AdsterraGate> : null;
  }
  return adProvider === 'adsense' && manualAdsReleased && eligible(advertisingPolicy, placements[placement].unit) ? children : null;
}
export function AdSlot({ placement, articlePath, locale = 'pt-BR' }: { placement: Placement; articlePath?: string; locale?: Locale }) {
  if (adProvider !== 'adsterra' || placement !== 'articleBody') return null;
  return <AdProvider placement={placement} articlePath={articlePath}><AdsterraSlot locale={locale} /></AdProvider>;
}
