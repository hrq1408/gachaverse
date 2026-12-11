import Link from 'next/link';
import { gameHubPath } from '@/i18n/tools';
import { endfieldCopy } from '@/content/endfield';
import { ToolMethodology } from '@/components/tool-methodology';
import type { Locale } from '@/i18n/locales';
import { localizedArticlePath } from '@/i18n/visual-content';
import { metaRoster } from './meta';
import { MetaConsole } from './meta-console';

export function MetaCenter({ locale = 'pt-BR' }: { locale?: Locale }) {
  const guides = Object.fromEntries(metaRoster.flatMap(row =>
    row.guide ? [[row.id, localizedArticlePath(row.guide, locale)]] : []));
  return <><MetaConsole locale={locale} guides={guides} /><div className="shell interior"><ToolMethodology tool="meta" locale={locale} /><section className="panel"><h2>Arknights: Endfield</h2><p>{endfieldCopy[locale].combat}</p><Link href={gameHubPath('arknights-endfield',locale)}>{endfieldCopy[locale].operators}</Link></section></div></>;
}
