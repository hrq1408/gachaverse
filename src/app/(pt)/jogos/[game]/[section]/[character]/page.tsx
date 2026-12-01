import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SectionPage } from '@/components/page-frames';
import { banners } from '@/content/banners';
import { buildCharacters, buildLabPath, characterHistory, characterPath } from '@/features/build-lab/catalog';
import { BuildWorkspace } from '@/features/build-lab/workspace';
import { pageMetadata } from '@/lib/site';

type Props = { params: Promise<{ game: string; section: string; character: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => buildCharacters.map(row => ({ game: row.game, section: 'personagens', character: row.id }));

async function resolve(params: Props['params']) {
  const { game, section, character } = await params;
  const row = section === 'personagens' ? buildCharacters.find(item => item.game === game && item.id === character) : null;
  if (!row) notFound();
  const banner = banners.find(entry => entry.id === row.banner && entry.game === game);
  if (!banner) throw new Error('Banner ausente no catálogo para ' + row.id);
  return { row, banner };
}

export async function generateMetadata({ params }: Props) {
  const { row } = await resolve(params);
  return pageMetadata(row.name + ' no Build Lab', 'Planeje equipamentos, discos e materiais de ' + row.name + ' com recomendações em revisão.', characterPath(row));
}

export default async function CharacterPage({ params }: Props) {
  const { row, banner } = await resolve(params);
  const history = characterHistory.filter(entry => entry.character === row.id);
  return <SectionPage eyebrow="Build Lab" title={row.name} description={row.availability}
    before={<Link className="back-link" href={buildLabPath}>Build Lab</Link>}>
    <article className="panel content-stack">
      <Image src={'/images/jogos/' + row.game + '.webp'} width={420} height={236}
        sizes="(max-width: 440px) 90vw, 420px" alt="Ilustração editorial da ambientação do jogo" style={{ maxWidth: '100%', height: 'auto' }} />
      <dl>
        <dt>Raridade, atributo e especialidade</dt><dd>{row.rarity} · {row.attribute} · {row.specialty}</dd>
        <dt>Versão e revisão</dt><dd>{row.version} · <time dateTime={row.reviewedOn}>{row.reviewedOn}</time></dd>
        <dt>Disponibilidade anunciada</dt><dd>Até <time dateTime={banner.end}>{banner.end}</time> às {banner.endTime}, horário do servidor.</dd>
        <dt>Equipamento anunciado</dt><dd>{row.engine}</dd>
      </dl>
      <p><strong>Recomendações provisórias.</strong> Atributos de Discos, alternativas F2P e prioridades de habilidades aguardam revisão no jogo.</p>
      <h2>Como avaliar a sinergia da equipe</h2><p>{row.teamNote}</p>
      <p><Link href={'/artigos/' + row.guide + '/'}>Ler o guia editorial</Link> · <Link href="/conteudo/calendario/">Consultar calendário</Link> · <Link href={'/jogos/' + row.game + '/personagens/'}>Central de personagens</Link></p>
    </article>
    <BuildWorkspace character={row} />
    <section className="panel content-stack">
      <h2>Histórico de versões</h2>
      {history.map(entry => <article key={entry.version + entry.field}>
        <h3>Versão {entry.version} · {entry.date}</h3>
        <p>{entry.field} · {entry.status}</p><p>{entry.previous} → {entry.current}</p>
        <p>{entry.reason} <a href={entry.source}>Fonte oficial</a></p>
      </article>)}
      <p>Revisão necessária depois da atualização.</p>
      <ul>{row.sources.map((url, i) => <li key={url}><a href={url}>Comunicado oficial {i + 1}</a></li>)}</ul>
    </section>
  </SectionPage>;
}
