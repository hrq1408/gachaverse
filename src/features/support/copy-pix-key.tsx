'use client';

import { Copy } from 'lucide-react';
import { useState } from 'react';

export function CopyPixKey({ pixKey, label, copied, failed }: { pixKey: string; label: string; copied: string; failed: string }) {
  const [notice, setNotice] = useState('');
  return <>
    <button type="button" className="button secondary" onClick={async () => {
      try {
        await navigator.clipboard.writeText(pixKey);
        setNotice(copied);
      } catch {
        setNotice(failed);
      }
    }}><Copy size={16} aria-hidden="true" /> {label}</button>
    <span role="status" aria-live="polite">{notice}</span>
  </>;
}
