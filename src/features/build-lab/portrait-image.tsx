'use client';

import Image from 'next/image';
import { useState, type ReactNode } from 'react';

export function PortraitImage({ src, size, alt = '', className, fallback }: {
  src: string | null; size: number; alt?: string; className?: string; fallback?: ReactNode;
}) {
  const [failed, setFailed] = useState<string | null>(null);
  if (!src || failed === src) return <>{fallback}</>;
  return <Image src={src} width={size} height={size} alt={alt} className={className}
    loading="lazy" onError={() => setFailed(src)} />;
}
