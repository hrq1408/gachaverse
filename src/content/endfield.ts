import type { Locale } from '@/i18n/locales';

export const endfieldSource = 'https://endfield.gryphline.com/en-us/news/0740';
export const endfieldRosterSource = 'https://endfield.gryphline.com/en-us/operator';
export const endfieldCombatSource = 'https://endfield.gryphline.com/en-us/news/4499';
export const endfieldTrailer = 'https://www.youtube.com/watch?v=7xexUq5np-8';
export const endfieldOperators = [
  { name: 'Kay', rarity: 6, equipment: null },
  { name: 'Mimino', rarity: 5, equipment: 'Star of Tomorrow' },
  ...['Argent Flow', 'Si', 'Ember', 'Lifeng', 'Ardelia', 'Last Rite', 'Pogranichnik']
    .map(name => ({ name, rarity: 6, equipment: null })),
  ...['Endministrator','Perlica','Chen Qianyu','Typhoeus','Purrchena','Arcane','Liino','Mi Fu','Camille','Zhuang Fangyi','Tangtang','Rossi','Laevatain','Yvonne','Gilberta','Alesh','Arclight','Avywenna','Da Pan','Snowshine','Wulfgard','Xaihi','Akekuri','Antal','Catcher','Estella','Fluorite'].map(name => ({name,rarity:null,equipment:null})),
] as const;

export const endfieldCopy = {
  'pt-BR': {
    intro: 'Explore Talos-II no RPG de ação gratuito da GRYPHLINE. Confira operadores documentados, recrutamento e eventos anunciados.',
    combat: 'Nas regras de combate documentadas, a maioria das habilidades de batalha e de combo pode ser usada sem interromper a sequência de ataques básicos.', operators: 'Operadores confirmados', rarity: 'Raridade', equipment: 'Arma anunciada no evento',
    recruitment: 'Recrutamento e eventos', kay: 'Kay é o destaque de Anvil, Backpack, Plus A Pot o’Honey até 23 de dezembro de 2026 às 11h59, horário do servidor.',
    mimino: 'Workers’ Guards: Roll Call começa em 16 de dezembro às 12h, horário do servidor, e oferece Mimino e a arma Star of Tomorrow mediante participação nas atividades indicadas.',
    next: 'Versão 2.0: a GRYPHLINE apresentou um novo capítulo no The Game Awards.', trailer: 'Ver trailer oficial',
    source: 'Notas oficiais da atualização', codes: 'Códigos de resgate', codeNote: 'A central ainda não tem códigos ativos confirmados em fonte oficial. Consulte os comunicados do jogo antes de tentar resgatar.',
  },
  en: {
    intro: 'Explore Talos-II in GRYPHLINE’s free action RPG. Find documented operators, recruitment and announced events.',
    combat: 'Under the documented combat rules, most battle skills and combo skills can be used without interrupting basic attack sequences.', operators: 'Confirmed operators', rarity: 'Rarity', equipment: 'Weapon announced for the event',
    recruitment: 'Recruitment and events', kay: 'Kay is featured in Anvil, Backpack, Plus A Pot o’Honey through December 23, 2026 at 11:59 a.m. server time.',
    mimino: 'Workers’ Guards: Roll Call starts December 16 at noon server time. Participate in the specified modes to earn Mimino and the Star of Tomorrow weapon.',
    next: 'Version 2.0: GRYPHLINE previewed a new chapter at The Game Awards.', trailer: 'Watch the official trailer',
    source: 'Official update notes', codes: 'Redemption codes', codeNote: 'This hub has yet to confirm an active code from an official source. Check the game’s announcements before redeeming.',
  },
  es: {
    intro: 'Explora Talos-II en el RPG de acción gratuito de GRYPHLINE. Consulta agentes documentados, reclutamiento y eventos anunciados.',
    combat: 'Según las reglas de combate documentadas, la mayoría de las habilidades de batalla y de combo se pueden usar sin interrumpir los ataques básicos.', operators: 'Agentes confirmados', rarity: 'Rareza', equipment: 'Arma anunciada para el evento',
    recruitment: 'Reclutamiento y eventos', kay: 'Kay es el agente destacado de Anvil, Backpack, Plus A Pot o’Honey hasta el 23 de diciembre de 2026 a las 11:59, hora del servidor.',
    mimino: 'Workers’ Guards: Roll Call comienza el 16 de diciembre a las 12:00, hora del servidor. Participa en las actividades indicadas para conseguir a Mimino y el arma Star of Tomorrow.',
    next: 'Versión 2.0: GRYPHLINE mostró un nuevo capítulo en The Game Awards.', trailer: 'Ver el tráiler oficial',
    source: 'Notas oficiales de la actualización', codes: 'Códigos de canje', codeNote: 'La central aún no tiene códigos activos confirmados por una fuente oficial. Consulta los anuncios del juego antes de canjear.',
  },
} satisfies Record<Locale, Record<string, string>>;
