import { SectionPage } from '@/components/page-frames';
import { EditorialIndex } from '@/components/editorial-pages';
import { notFound } from 'next/navigation';
import { SectionContent } from '@/components/catalog';
import { sections, sectionPath } from '@/content/catalog';
import { findArticles, sectionHasContent } from '@/content/editorial';
import { pageMetadata } from '@/lib/site';
import { guideAlternates, withLanguages } from '@/i18n/seo';
import { GamingDesk } from '@/components/gaming-desk';
import { gamingCategories, gamingDesks, isGamingCategory } from '@/lib/gaming-editorial';
import { toolAlternates, toolPath } from '@/i18n/tools';

type Props = { params: Promise<{ section: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => [...sections.filter(section => sectionHasContent(section)).map(({ slug }) => ({ section: slug })),
  ...gamingCategories.filter(category=>category!=='noticias').map(section=>({section}))];

async function resolveSection(params: Props['params']) {
  const { section } = await params;
  const category = sections.find(({ slug }) => slug === section);
  if (!category || !sectionHasContent(category)) notFound();
  return category;
}

export async function generateMetadata({ params }: Props) {
  const {section}=await params;
  if(section!=='noticias'&&isGamingCategory(section)){
    const {tool}=gamingDesks[section];
    const [title,description]=gamingDesks[section]['pt-BR'];
    return withLanguages(pageMetadata(title,description,toolPath(tool,'pt-BR')),toolAlternates(tool));
  }
  const category = await resolveSection(params);
  const metadata = pageMetadata(category.title, category.description, sectionPath(category),
    sectionHasContent(category));
  return category.slug === 'artigos' ? withLanguages(metadata, guideAlternates()) : metadata;
}

export default async function ContentSection({ params }: Props) {
  const {section}=await params;
  if(section!=='noticias'&&isGamingCategory(section)) return <GamingDesk category={section} locale="pt-BR" />;
  const category = await resolveSection(params);
  if (category.slug === 'artigos' && sectionHasContent(category)) return <EditorialIndex locale="pt-BR" title={category.title} description={category.description} entries={findArticles(category).map(article => ({ article }))} />;
  return <SectionPage eyebrow="GachaVerse" title={category.title} description={category.description}>
    <SectionContent section={category} />
  </SectionPage>;
}

