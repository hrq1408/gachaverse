import { endfieldCopy } from '@/content/endfield';
import { EditorialGame } from '@/components/editorial-pages';
import { notFound } from 'next/navigation';
import { games, gamePath } from '@/content/catalog';
import { pageMetadata } from '@/lib/site';
import { petitLaunch } from '@/content/petit-planet';

type Props = { params: Promise<{ game: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => games.map(({ slug }) => ({ game: slug }));

export async function generateMetadata({ params }: Props) {
  const { game } = await params;
  const entry = games.find(({ slug }) => slug === game);
  if (!entry) notFound();
  return pageMetadata(entry.name, entry.slug === 'petit-planet' ? petitLaunch.descriptions['pt-BR'] : entry.slug === 'arknights-endfield' ? endfieldCopy['pt-BR'].intro :
    `Hub brasileiro de ${entry.name} com guias e resgate.`, gamePath(entry));
}

export default async function GamePage({ params }: Props) {
  const { game } = await params;
  const entry = games.find(item => item.slug === game);
  if (!entry) notFound();
  return <EditorialGame game={entry} locale="pt-BR" />;
}
