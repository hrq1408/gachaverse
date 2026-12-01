'use client';

import { useEffect, useRef, useState } from 'react';
import { AdPlaceholder } from './placeholder';
import type { Locale } from '@/i18n/locales';
import { adsterraCopy, adsterraDocument, adsterraFormat, adsterraFrameSandbox, adsterraUnits, type AdsterraDisplayFormat } from './adsterra';

export function AdsterraSlot({ placement, locale }: { placement: 'home' | 'articleBody'; locale: Locale }) {
  const container = useRef<HTMLDivElement>(null);
  const [format, setFormat] = useState<AdsterraDisplayFormat | null>(null);

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setFormat(adsterraFormat(placement, entry.contentRect.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, [placement]);

  const label = adsterraCopy[locale].label;
  return <div ref={container} style={{ width: '100%', minWidth: 0 }}>
    {format && <AdPlaceholder label={label}>
      <iframe key={format} title={label} sandbox={adsterraFrameSandbox} referrerPolicy="no-referrer"
        loading="lazy" width={adsterraUnits[format].width} height={adsterraUnits[format].height}
        style={{ display: 'block', marginInline: 'auto', border: 0, maxWidth: '100%' }} src={'data:text/html;charset=utf-8,' + encodeURIComponent(adsterraDocument(format))} />
    </AdPlaceholder>}
  </div>;
}
