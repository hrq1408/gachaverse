export const petitLaunch = {
  starts: '2026-12-04T09:00:00+08:00',
  featuredUntil: '2026-12-18T01:00:00Z',
  cover: '/images/jogos/petit-planet.webp',
  faq: 'https://planet.hoyoverse.com/en-us/news?detail=167464',
  download: 'https://planet.hoyoverse.com/en-us/home?detail=167463',
  login: 'https://planet.hoyoverse.com/en-us/news?detail=167465',
  rates: 'https://planet.hoyoverse.com/en-us/home/',
  neighbors: 'https://planet.hoyoverse.com/en-us/home?tab=1',
  descriptions: {
    'pt-BR': 'Guias e ferramentas do simulador de vida da HoYoverse. Confira como começar, resgatar recompensas e organizar seu planeta.',
    en: 'Guides and tools for HoYoverse’s life sim. Learn how to start, claim launch rewards and organize your planet.',
    es: 'Guías y herramientas del simulador de vida de HoYoverse. Aprende a empezar, recoger recompensas y organizar tu planeta.',
  },
} as const;

type EventDetails = { 'pt-BR': string; en: string; es: string };
type GameEvent = {
  id: string; game: string; name: string; start?: string; end?: string; source: string; details: EventDetails; format?: 'broadcast' | 'release';
};

export const gameEvents: GameEvent[] = [
  {
    id: 'hsr-48-special-program', format: 'broadcast', game: 'honkai-star-rail', name: 'Honkai: Star Rail · 4.8 Special Program',
    start: '2026-12-11T19:30:00+08:00', source: 'https://www.hoyolab.com/article/47713469',
    details: {
      'pt-BR': 'Programa especial Traveler from the Film Reel, em 11 de dezembro às 8h30 de Brasília.',
      en: 'Traveler from the Film Reel Special Program, December 11 at 11:30 UTC.',
      es: 'Programa especial Traveler from the Film Reel, el 11 de diciembre a las 11:30 UTC.',
    },
  },
  {
    id: 'petit-planet-snowfall-pass', game: 'petit-planet', name: 'Petit Planet · Season of Snowfall Travel Pass',
    start: '2026-12-11T06:00:00+08:00', end: '2027-02-22T05:59:59+08:00',
    source: 'https://www.hoyolab.com/article/47645471',
    details: {
      'pt-BR': 'Conclua “First Starsea Voyage” para abrir o passe. A venda encerra três horas antes do fim da validade do passe.',
      en: 'Complete “First Starsea Voyage” to unlock the pass. Pass sales close three hours before the active period ends.',
      es: 'Completa «First Starsea Voyage» para desbloquear el pase. La venta termina tres horas antes de que acabe su periodo activo.',
    },
  },
  {
    id: 'genshin-73-release', game: 'genshin-impact', name: 'Genshin Impact · 7.3 The World She Loves',
    source: 'https://www.youtube.com/watch?v=OCC5F4cqTdc',
    details: {
      'pt-BR': 'Lançamento anunciado em 16 de dezembro. Anastasya e Danica estreiam após a atualização. Nicole e Varka retornam na segunda fase.',
      en: 'Release announced for December 16. Anastasya and Danica debut after the update. Nicole and Varka return in the second phase.',
      es: 'Lanzamiento anunciado para el 16 de diciembre. Anastasya y Danica debutan tras la actualización. Nicole y Varka regresan en la segunda fase.',
    },
  },
  {
    id: 'petit-planet', game: 'petit-planet', name: 'Petit Planet · Seven Cups of Tea Beneath the Boughs',
    start: petitLaunch.starts, source: petitLaunch.login,
    details: {
      'pt-BR': 'Conclua o trecho da história “Miracle Parade Station” para abrir a Central de Eventos. Reivindique 10 Curio Sea Whistles ao longo de sete dias de login. O check-in reinicia às 06h no horário do servidor.',
      en: 'Complete the “Miracle Parade Station” story memo to open the Event Center. Claim 10 Curio Sea Whistles across seven days of check-ins. Check-ins reset at 06:00 server time.',
      es: 'Completa el episodio «Miracle Parade Station» para abrir el centro de eventos. Recoge 10 Curio Sea Whistles durante siete días de inicio de sesión. El registro se reinicia a las 06:00 del servidor.',
    },
  },
  {
    id: 'petit-planet-growth-rewards', game: 'petit-planet', name: 'Petit Planet · Planet Growth Rewards',
    start: petitLaunch.starts, source: 'https://www.hoyolab.com/article/47645520',
    details: {
      'pt-BR': 'Conclua “Miracle Parade Station” e recolha os prêmios ao subir o nível da Luca Arbor. São 10 Sea Whistles no total até o nível 30. O evento termina no dia seguinte à retirada de todas as recompensas.',
      en: 'Complete “Miracle Parade Station” and claim rewards as you level up the Luca Arbor, including 10 Sea Whistles in total by level 30. The event ends the day after you claim all rewards.',
      es: 'Completa «Miracle Parade Station» y recoge los premios al subir el nivel del Luca Arbor. Puedes conseguir 10 Sea Whistles en total hasta el nivel 30. El evento termina al día siguiente de recoger todos los premios.',
    },
  },
  {
    id: 'genshin-72-ley-line-overflow', game: 'genshin-impact', name: 'Genshin Impact · Ley Line Overflow',
    source: 'https://www.hoyolab.com/article/47654970',
    details: {
      'pt-BR': 'De 7 de dezembro às 04h a 14 de dezembro às 03h59 (horário do servidor). Use Resina Original para resgatar recompensas em Flores da Riqueza ou da Revelação e receber o dobro, até três vezes por dia.',
      en: 'December 7 at 04:00 to December 14 at 03:59 (server time). Spend Original Resin at Blossoms of Wealth or Revelation to earn double rewards up to three times per day.',
      es: 'Del 7 de diciembre a las 04:00 al 14 de diciembre a las 03:59 (hora del servidor). Usa Resina original en las flores de riqueza o de revelación para duplicar las recompensas hasta tres veces al día.',
    },
  },
  {
    id: 'petit-planet-archiboo', game: 'petit-planet', name: 'Petit Planet · Archiboo Top Giveaway',
    end: '2026-12-25T10:00:00+08:00', source: 'https://planet.hoyoverse.com/en-us/news?detail=167464',
    details: {
      'pt-BR': 'Forme um grupo de três pessoas pré-registradas na página oficial da campanha. Após desbloquear a Central de Eventos, recolha o pacote de escolha de uma peça Archiboo.',
      en: 'Form a group of three preregistered players on the official campaign page. Unlock the Event Center to claim the Archiboo Top Choice Pack.',
      es: 'Forma un grupo de tres jugadores prerregistrados en la página oficial de la campaña. Desbloquea el centro de eventos para reclamar el paquete de elección de Archiboo.',
    },
  },
  {
    id: 'long-night', game: 'genshin-impact', name: 'Genshin Impact · Long Night',
    end: '2026-12-15T23:59:00+08:00', source: 'https://genshin.hoyoverse.com/m/en/news/detail/167624',
    details: {
      'pt-BR': 'Evento web aberto em 4 de dezembro, a partir do Rank de Aventura 1. Complete as tarefas e ilumine silhuetas para receber Gemas Essenciais pelo correio do jogo.',
      en: 'Web event open since December 4, from Adventure Rank 1. Complete tasks and light up silhouettes to receive Primogems in your in-game mail.',
      es: 'Evento web abierto desde el 4 de diciembre, a partir del Rango de Aventura 1. Completa tareas e ilumina siluetas para recibir Protogemas por el correo del juego.',
    },
  },
  {
    id: 'genshin-special-program-73', game: 'genshin-impact', name: 'Genshin Impact · 7.3',
    start: '2026-12-04T07:00:00-05:00', source: 'https://genshin.hoyoverse.com/m/en/news/detail/167569',
    details: {
      'pt-BR': 'Horário anunciado para o programa especial: 9h de 4 de dezembro em Brasília. Consulte o comunicado para encontrar a transmissão oficial.',
      en: 'The announced timeslot for the special program was December 4 at 12:00 UTC. Check the publisher notice for the official stream.',
      es: 'El horario anunciado para el programa especial fue el 4 de diciembre a las 12:00 UTC. Consulta el aviso para ver los canales oficiales.',
    },
  },
  {
    id: 'zzz-34-special-visitor', game: 'zenless-zone-zero', name: 'Zenless Zone Zero · Special Visitor',
    source: 'https://zenless.hoyoverse.com/en-us/news/167559?page=news',
    details: {
      'pt-BR': 'A versão 3.4 oferece Robin e materiais para o nível 40 no evento de login da colaboração. Confira o prazo no menu de eventos. Kafka tem uma Busca de Sinal própria anunciada para depois de 1º de janeiro.',
      en: 'Version 3.4 offers Robin and materials to reach level 40 through the crossover login event. Check the event screen for its deadline. Kafka has a separate Signal Search announced for after January 1.',
      es: 'La versión 3.4 ofrece a Robin y materiales para subirla al nivel 40 en el evento de inicio de sesión. Consulta el plazo dentro del juego. La búsqueda de señales de Kafka se anunció por separado para después del 1 de enero.',
    },
  },
  {
    id: 'hsr-47-planar-fissure', game: 'honkai-star-rail', name: 'Honkai: Star Rail · Planar Fissure',
    source: 'https://www.hoyolab.com/article/47526861',
    details: {
      'pt-BR': 'Até 7 de dezembro às 03h59, no horário do servidor. Acesse a extração de Ornamentos Planares depois de desbloqueá-la. As oportunidades de recompensa dupla são limitadas e não reiniciam durante o evento.',
      en: 'Through December 7 at 03:59 server time. Unlock Planar Ornaments to take part. Double-reward opportunities are limited and do not reset during the event.',
      es: 'Hasta el 7 de diciembre a las 03:59 del servidor. Desbloquea los ornamentos planares para participar. Las oportunidades de recompensas dobles son limitadas y no se reinician.',
    },
  },
  {
    id: 'hsr-48-astra', game: 'honkai-star-rail', name: 'Honkai: Star Rail · Astra Yao (4.8)',
    source: 'https://www.hoyolab.com/article/47507004',
    details: {
      'pt-BR': 'Benefício anunciado para depois da atualização 4.8 até o fim da 5.0: Astra Yao (Harmonia, Quântico) e materiais para o nível 60. A oferta ainda depende do lançamento da 4.8.',
      en: 'A future login reward announced for after the 4.8 update through the end of 5.0: Astra Yao (Harmony, Quantum) and materials for level 60. This reward starts with 4.8.',
      es: 'Recompensa anunciada para después de la actualización 4.8 y hasta el final de la 5.0: Astra Yao (Armonía, Cuántico) y materiales para el nivel 60. La recompensa comienza con la 4.8.',
    },
  },
];
