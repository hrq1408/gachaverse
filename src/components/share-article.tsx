'use client';

import { useState } from 'react';
import { Share2 } from 'lucide-react';
import { trackAction } from '@/lib/analytics';
import type { Locale } from '@/i18n/locales';

const copy = {
  'pt-BR': ['Compartilhar matéria', 'Link copiado.', 'O navegador não conseguiu compartilhar o link.'],
  en: ['Share article', 'Link copied.', 'The browser could not share the link.'],
  es: ['Compartir artículo', 'Enlace copiado.', 'El navegador no pudo compartir el enlace.'],
} as const;

export function ShareArticle({ locale, path, title, slug, origin }: { locale: Locale; path: string; title: string; slug: string; origin?: string }) {
  const [message,setMessage] = useState('');
  const c=copy[locale];
  async function share() {
    const url=new URL(path,origin ?? location.origin).href;
    try {
      if(navigator.share) { await navigator.share({ title,url }); }
      else {
        await navigator.clipboard.writeText(url);
        setMessage(c[1]);
      }
      trackAction('editorial_share',{article_slug:slug,locale});
    } catch(error) {
      if (!(error instanceof DOMException && error.name==='AbortError')) setMessage(c[2]);
    }
  }
  return <div className="article-share"><button type="button" className="button secondary" onClick={() => void share()}>
    <Share2 size={16} aria-hidden="true" />{c[0]}</button><span role="status">{message}</span></div>;
}
