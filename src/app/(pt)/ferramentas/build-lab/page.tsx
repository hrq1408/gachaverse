import { SectionPage } from '@/components/page-frames';
import { buildCharacters, buildLabPath } from '@/features/build-lab/catalog';
import { CharacterDirectory } from '@/features/build-lab/directory';
import { pageMetadata } from '@/lib/site';

const summary = 'Pesquise personagens e acompanhe equipamentos, discos e materiais em planos individuais.';
export const metadata = pageMetadata('Build Lab de jogos gacha', summary, buildLabPath);
export default function BuildLab() {
  return <SectionPage eyebrow="Ferramentas" title="Build Lab" description={summary}>
    <CharacterDirectory entries={buildCharacters} />
  </SectionPage>;
}
