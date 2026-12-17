import { buildCharacters } from '@/features/build-lab/catalog';
import { CharacterDirectory } from '@/features/build-lab/directory';
import { SectionPage } from '@/components/page-frames';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SectionContent } from '@/components/catalog';
import { games, gamePath, sections, sectionPath } from '@/content/catalog';
import { sectionHasContent } from '@/content/editorial';
import { pageMetadata } from '@/lib/site';
import { withLanguages } from '@/i18n/seo';
import { codeGameAlternates } from '@/i18n/tools';

type Props = { params: Promise<{ game: string; section: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => games.flatMap((game) =>
  sections.filter(section => !['petit-planet','arknights-endfield','silver-palace'].includes(game.slug) || sectionHasContent(section, game))
    .map((section) => ({ game: game.slug, section: section.slug })),
);

async function resolvePage(params: Props['params']) {
  const { game, section } = await params;
  const entry = games.find(({ slug }) => slug === game);
  const category = sections.find(({ slug }) => slug === section);
  if (!entry || !category || (['petit-planet','arknights-endfield','silver-palace'].includes(entry.slug) && !sectionHasContent(category, entry))) notFound();
  return { entry, category };
}

export async function generateMetadata({ params }: Props) {
  const { entry, category } = await resolvePage(params);
  const description = category.slug === 'codigos'
    ? `Consulte códigos de ${entry.name}, recompensas, prazos e fontes. Veja como resgatar no canal oficial.`
    : category.slug === 'calendario'
      ? entry.slug === 'petit-planet' ? 'Consulte as datas e recompensas dos eventos anunciados para Petit Planet.'
        : `Veja o calendário de banners de ${entry.name}, com datas, destaques e fontes oficiais.`
      : category.slug === 'artigos' ? `Encontre guias e matérias sobre ${entry.name} em português.`
        : category.slug === 'equipes' ? `Consulte guias de equipes de ${entry.name}, com funções, composição e sinergias.` : category.description;
  const metadata = pageMetadata(`${category.title} de ${entry.name}`, description, sectionPath(category, entry),
    sectionHasContent(category, entry));
  return category.slug === "codigos" ? withLanguages(metadata, codeGameAlternates(entry.slug)) : metadata;
}

export default async function GameSection({ params }: Props) {
  const { entry, category } = await resolvePage(params);
  const characters = category.slug === 'personagens' ? buildCharacters.filter(row => row.game === entry.slug) : [];
  const eventCalendar = entry.slug === 'petit-planet' && category.slug === 'calendario';
  return <SectionPage eyebrow={entry.name} title={eventCalendar ? 'Calendário de eventos' : category.title}
    description={eventCalendar ? 'Veja eventos e recompensas anunciados para Petit Planet.' : category.description}
    before={<Link href={gamePath(entry)} className="back-link">{entry.name}</Link>}>
    {characters.length > 0 ? <CharacterDirectory entries={characters} /> : <SectionContent section={category} game={entry} />}
  </SectionPage>;
}

