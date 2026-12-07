import type { Locale } from '@/i18n/locales';
import { GamingDesk } from './gaming-desk';

export function NewsPage({ locale }: { locale: Locale }) {
  return <GamingDesk category="noticias" locale={locale} />;
}
