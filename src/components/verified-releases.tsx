import type { Locale } from '@/i18n/locales';

const launches = [
  {
    name: 'Neverness to Everness',
    source: 'https://nte.perfectworld.com/en/article/news/gamebroad/20260426/261931.html',
    copy: {
      'pt-BR': 'RPG urbano sobrenatural. Lançamento global em 29/04/2026 para PC, Mac, iOS, Android e PS5.',
      en: 'Supernatural urban RPG. Global launch on April 29, 2026 for PC, Mac, iOS, Android and PS5.',
      es: 'RPG urbano sobrenatural. Lanzamiento mundial el 29/04/2026 para PC, Mac, iOS, Android y PS5.',
    },
  },
  {
    name: 'Azur Promilia',
    source: 'https://peak.nexon.com/en/post/3156',
    copy: {
      'pt-BR': 'RPG de fantasia com companheiros Qibo. Edição sul-coreana lançada em 26/11/2026 para PC e dispositivos móveis.',
      en: 'Fantasy RPG with Qibo companions. The South Korean edition launched on November 26, 2026 on PC and mobile.',
      es: 'RPG de fantasía con compañeros Qibo. La edición surcoreana se lanzó el 26/11/2026 para PC y móviles.',
    },
  },
  {
    name: 'Transformers: Eternal War',
    source: 'https://play.google.com/store/apps/details?gl=US&id=com.wanda.transformers.gg.am',
    copy: {
      'pt-BR': 'RPG estratégico de equipes com combate idle. Lançamento global em 12/11/2026 para Android e iOS.',
      en: 'Squad-based strategy RPG with idle combat. Global launch on November 12, 2026 for Android and iOS.',
      es: 'RPG estratégico por equipos con combate idle. Lanzamiento mundial el 12/11/2026 para Android y iOS.',
    },
  },
  {
    name: 'Tokyo Revengers UNLIMITED',
    source: 'https://prtimes.jp/main/html/rd/p/000001109.000042572.html',
    copy: {
      'pt-BR': 'RPG de ação com montagem de equipes e histórias originais. A edição mundial estreou em 30/11/2026 para Android e iOS, com textos em inglês e japonês.',
      en: 'Action RPG with team building and original stories. The worldwide edition launched on November 30, 2026 for Android and iOS, with English and Japanese text.',
      es: 'RPG de acción con formación de equipos e historias originales. La edición mundial se lanzó el 30/11/2026 para Android y iOS, con textos en inglés y japonés.',
    },
  },
  {
    name: 'Digimon Alysion',
    source: 'https://digimon-alysion.com/en/news/011.php',
    copy: {
      'pt-BR': 'Jogo de cartas digital para smartphones, com pacotes de cartas colecionáveis. A Bandai anunciou o lançamento em 25/11/2026.',
      en: 'Digital card game for smartphones with collectible booster packs. Bandai announced its release on November 25, 2026.',
      es: 'Juego digital de cartas para móviles con sobres coleccionables. Bandai anunció su lanzamiento el 25/11/2026.',
    },
  },
] as const;

const labels = {
  'pt-BR': ['Outros jogos verificados', 'Fonte oficial'],
  en: ['Other verified games', 'Official source'],
  es: ['Otros juegos verificados', 'Fuente oficial'],
} as const;

export function VerifiedReleases({ locale }: { locale: Locale }) {
  const [title, source] = labels[locale];
  return <section className="my-8" aria-labelledby="verified-releases">
    <h2 id="verified-releases">{title}</h2>
    <ul className="card-grid">{launches.map(game => <li className="panel" key={game.name}>
      <h3>{game.name}</h3><p>{game.copy[locale]}</p><a href={game.source}>{source} · {game.name}</a>
    </li>)}</ul>
  </section>;
}
