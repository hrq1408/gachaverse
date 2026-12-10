import { ToolMethodology } from '@/components/tool-methodology';
import type { Locale } from '@/i18n/locales';
import { localizedArticlePath } from '@/i18n/visual-content';
import { metaRoster } from './meta';
import { MetaConsole } from './meta-console';

export function MetaCenter({ locale = 'pt-BR' }: { locale?: Locale }) {
  const guides = Object.fromEntries(metaRoster.flatMap(row =>
    row.guide ? [[row.id, localizedArticlePath(row.guide, locale)]] : []));
  return <><MetaConsole locale={locale} guides={guides} /><div className="shell interior"><ToolMethodology tool="meta" locale={locale} /></div></>;
}
