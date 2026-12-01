'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { adsterraPreferenceEvent, adsterraPreferenceKey } from './adsterra';
import { legacyStorageClear, readAdPreference, requestAdEligibility } from './privacy';

export function AdsterraGate({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [authorizedPath, setAuthorizedPath] = useState<string | null>(null);

  useEffect(() => {
    let check: AbortController | undefined;
    const allowed = () => location.hostname === 'gachaverse.pages.dev' &&
      (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl !== true &&
      readAdPreference(adsterraPreferenceKey);
    async function sync() {
      check?.abort();
      const current = check = new AbortController();
      setAuthorizedPath(null);
      if (!allowed() || !await legacyStorageClear(window.indexedDB) || current.signal.aborted || !allowed()) return;
      if (await requestAdEligibility(current.signal) && !current.signal.aborted && allowed()) {
        setAuthorizedPath(path);
      }
    }
    function storage(event: StorageEvent) {
      if (event.key === adsterraPreferenceKey || event.key === null) void sync();
    }
    void sync();
    window.addEventListener('storage', storage);
    window.addEventListener(adsterraPreferenceEvent, sync);
    return () => {
      check?.abort();
      window.removeEventListener('storage', storage);
      window.removeEventListener(adsterraPreferenceEvent, sync);
    };
  }, [path]);

  return authorizedPath === path ? children : null;
}
