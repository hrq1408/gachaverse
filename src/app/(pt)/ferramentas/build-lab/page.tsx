import { MetaCenter } from '@/features/build-lab/meta-center';
import { metaCopy } from '@/features/build-lab/copy';
import { withLanguages } from '@/i18n/seo';
import { toolAlternates, toolPath } from '@/i18n/tools';
import { pageMetadata } from '@/lib/site';

const title = metaCopy['pt-BR'].title;
export const metadata = withLanguages(pageMetadata(title, metaCopy['pt-BR'].lead, toolPath('meta', 'pt-BR')), toolAlternates('meta'));
export default function BuildLab() {
  return <MetaCenter />;
}
