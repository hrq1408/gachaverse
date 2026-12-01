'use client';

import { useEffect, useRef, useState } from 'react';
import type { AdsterraPlacement } from './config';
import { AdPlaceholder } from './placeholder';
import type { Locale } from '@/i18n/locales';
import { additionalAdsterraUnitsVerified, adsterraCopy, adsterraDocument, adsterraFormat, adsterraFrameSandbox, adsterraUnits, type AdsterraFormat } from './adsterra';

export function AdsterraSlot({ placement, locale }: { placement: AdsterraPlacement; locale: Locale }) {
  const container = useRef<HTMLDivElement>(null);
  const [format, setFormat] = useState<AdsterraFormat | null>(null);

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setFormat(adsterraFormat(placement, entry.contentRect.width, additionalAdsterraUnitsVerified)));
    observer.observe(element);
    return () => observer.disconnect();
  }, [placement]);

  const unit = format ? adsterraUnits[format] : null;
  const label = adsterraCopy[locale].label;
  return <div ref={container} style={{ width: '100%', minWidth: 0 }}>
    {unit && format && <AdPlaceholder label={label}>
      <iframe key={format} title={label} sandbox={adsterraFrameSandbox} referrerPolicy="no-referrer"
        loading="lazy" width={unit.width} height={unit.height}
        style={{ display: 'block', marginInline: 'auto', border: 0, maxWidth: '100%' }} src={'data:text/html;charset=utf-8,' + encodeURIComponent(adsterraDocument(format))} />
    </AdPlaceholder>}
  </div>;
}
