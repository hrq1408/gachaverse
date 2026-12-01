import type { ReactNode } from 'react';

export function AdPlaceholder({ label, children }: { label: string; children: ReactNode }) {
  return <aside aria-label={label} style={{ marginBlock: '1.5rem', textAlign: 'center' }}>
    <span>{label}</span>{children}
  </aside>;
}
