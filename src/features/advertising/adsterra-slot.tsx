'use client';

import { useEffect, useRef, useState } from 'react';
import { AdPlaceholder } from './placeholder';
import type { Locale } from '@/i18n/locales';
import { adsterraCopy, adsterraDocument, adsterraFormat, adsterraFrameSandbox, adsterraUnits } from './adsterra';

export function AdsterraSlot({ locale }: { locale: Locale }) {
  const container = useRef<HTMLDivElement>(null);
  const [fits, setFits] = useState(false);

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setFits(adsterraFormat('articleBody', entry.contentRect.width) === 'article'));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const unit = adsterraUnits.article;
  const label = adsterraCopy[locale].label;
  return <div ref={container} style={{ width: '100%', minWidth: 0 }}>
    {fits && <AdPlaceholder label={label}>
      <iframe title={label} sandbox={adsterraFrameSandbox} referrerPolicy="no-referrer"
        loading="lazy" width={unit.width} height={unit.height}
        style={{ display: 'block', marginInline: 'auto', border: 0, maxWidth: '100%' }} src={'data:text/html;charset=utf-8,' + encodeURIComponent(adsterraDocument('article'))} />
    </AdPlaceholder>}
  </div>;
}
