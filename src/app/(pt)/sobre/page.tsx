import Link from 'next/link';
import { InstitutionalPage } from '@/components/page-frames';
import { pageMetadata } from '@/lib/site';

const description = 'Conheça o GachaVerse e seus critérios editoriais.';
export const metadata = pageMetadata('Sobre', description, '/sobre/');

export default function About() {
  return <InstitutionalPage as="div" eyebrow="Sobre o portal" title="GachaVerse" description={description}>
      <p>O GachaVerse é um portal independente de jogos, com guias e ferramentas de gacha em português, inglês e espanhol.</p>
      <h2>Critérios editoriais</h2>
      <p>A assinatura Equipe editorial do GachaVerse identifica o trabalho coletivo. Buscamos anúncios, documentação do jogo e canais oficiais para verificar datas, recompensas e mecânicas. Se uma informação só tiver confirmação parcial, indicamos o que falta. Em builds, informamos o contexto e as limitações da análise. Exemplos hipotéticos são identificados no texto.</p>
      <h2>Uso de inteligência artificial</h2>
      <p>Usamos IA para auxiliar na organização de pautas, na redação e na tradução. A assinatura indica responsabilidade editorial do portal. Para conferir informações sobre o jogo, consulte as referências da matéria. Exemplos hipotéticos são identificados e qualquer relato de teste precisa corresponder a um teste realizado.</p>
      <h2>Correções</h2>
      <p>Qualquer leitor pode apontar um link quebrado, um código vencido ou uma instrução desatualizada. Indique a página, o trecho e a referência. Quando uma correção muda uma orientação importante, registre a mudança e a data no artigo. Envie o relato pela <Link href="/contato/">área de contato</Link>.</p>
      <h2>Publicidade</h2>
      <p>Os espaços publicitários permanecem desativados até a aprovação do Google AdSense. Saiba como identificamos <Link href="/publicidade-e-afiliados/">publicidade e links de afiliados</Link>.</p>
    </InstitutionalPage>;
}

