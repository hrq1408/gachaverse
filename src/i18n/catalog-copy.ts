import type { Locale } from './locales';

const bannerNames: Record<string, Partial<Record<Locale, string>>> = {
  'Fragmento Lunar da Luz': { en: 'Lightbearing Moonshard', es: 'Refulgencia de la Luna' },
  'Ramo Dourado do Juramento Gelado': { en: 'Golden Frostbound Oath', es: 'Rama del Juramento Escarchado' },
  Linnea: { es: 'Linnéa' },
  Sunbringer: { 'pt-BR': 'Alvorada', es: 'Dama del Albor' },
  'Incarcerating Grip': { es: 'Agarre de encarcelación' },
  'Chief Sidekick': { es: 'Subalterno jefe' },
  // Kuro Games, anuncio de la versión 3.8, fase I (/es/main/news/detail/5763).
  'Solsworn Ciphers': { es: 'Interpretación Solística' },
  'Emerald Sentence': { es: 'Sentencia esmeralda' },
};

export const localizedBannerName = (value: string, locale: Locale) => bannerNames[value]?.[locale] ?? value;

const rewards: Record<string, readonly [string, string]> = {
  'Curio Sea Whistles': ['Curio Sea Whistles', 'Curio Sea Whistles'],
  "Apitos do Mar de Curios": ["Curio Sea Whistles", "Curio Sea Whistles"],
  "Minérios de Refinamento Místico": ["Mystic Enhancement Ore", "Minerales de refinamiento místico"],
  "Éteres Refinados": ["Refined Aether", "Éter refinado"],
  "Créditos de Concha": ["Shell Credits", "Créditos caparazón"],
  'Quartz': ['Quartz', 'Cuarzo'],
  'Premium Resonance Potions': ['Premium Resonance Potions', 'Pociones de resonancia prémium'],
  'Advanced Revival Inhalers': ['Advanced Revival Inhalers', 'Inhaladores de reanimación avanzados'],
  'Medium Revival Inhalers': ['Medium Revival Inhalers', 'Inhaladores de reanimación medianos'],
  'Medium Energy Bags': ['Medium Energy Bags', 'Bolsas de energía medianas'],
  'Premium Enclosure Tank III': ['Premium Enclosure Tank III', 'Tanques de hábitat prémium III'],
  'Premium Tuners': ['Premium Tuners', 'Sintonizadores prémium'],
  'Advanced Sealed Tubes': ['Advanced Sealed Tubes', 'Tubos sellados avanzados'],
  'Oroberyl': ['Oroberyl', 'Oroberyl'],
  'T-Creds': ['T-Creds', 'Créditos T'],
  'Intermediate Combat Records': ['Intermediate Combat Records', 'Registros de combate intermedios'],
  'Advanced Combat Records': ['Advanced Combat Records', 'Registros de combate avanzados'],
  'Arms INSP Kits': ['Arms INSP Kits', 'Kits de inspección de armas'],
  'quartzo': ['Quartz', 'Cuarzo'],
  'pedras': ['Stone', 'Piedra'],
  'Dough': ['Dough', 'Dough'],
  "Astrites": [
    "Astrite",
    "Astrita"
  ],
  "balões de Éon": [
    "Aeon Balloons",
    "globos de Eón"
  ],
  "Combustível": [
    "Fuel",
    "Combustible"
  ],
  "Créditos": [
    "Credits",
    "Créditos"
  ],
  "Dennies": [
    "Dennies",
    "deniques"
  ],
  "Experiências do Aventureiro": [
    "Adventurer’s Experience",
    "Experiencia del Aventurero"
  ],
  "Gemas Essenciais": [
    "Primogems",
    "Protogemas"
  ],
  "Guias do Viajante": [
    "Traveler’s Guides",
    "Guías del viajero"
  ],
  "Jades Estelares": [
    "Stellar Jades",
    "Jade estelar"
  ],
  "Lições do Herói": [
    "Hero’s Wit",
    "Ingenio del Héroe"
  ],
  "Materiais de experiência": [
    "EXP materials",
    "Materiales de EXP"
  ],
  "Minérios de Refinamento Fino": [
    "Fine Enhancement Ore",
    "Mineral de refinamiento fino"
  ],
  "Mora": [
    "Mora",
    "Mora"
  ],
  "Poções de Ressonância Premium": [
    "Premium Resonance Potions",
    "Pociones de resonancia prémium"
  ],
  "Policromos": [
    "Polychromes",
    "películas"
  ]
};
const notes: Record<string, readonly [string, string]> = {
  "Servidor América relatado por fonte secundária.": [
    "A secondary source reports availability on the America server.",
    "Una fuente secundaria informa disponibilidad en el servidor de América.",
  ],
  "As fontes divergem sobre a validade. Restrição a PC relatada.": [
    "Sources disagree on availability and report a PC restriction.",
    "Las fuentes discrepan sobre la vigencia e indican una restricción a PC.",
  ],
  'Recompensas relatadas por guias independentes. Prazo e resgate ainda aguardam conferência na fonte primária.': [
    'Rewards reported by independent guides. The deadline and redemption still need primary-source confirmation.',
    'Las recompensas proceden de guías independientes. El plazo y el canje están pendientes de confirmación en la fuente primaria.',
  ],
  "As fontes divergem sobre a disponibilidade. Não foi localizado um prazo oficial.": [
    "Sources disagree on availability. An official deadline could not be found.",
    "Las fuentes discrepan sobre la disponibilidad. No se encontró un plazo oficial."
  ],
  "As fontes divergem sobre as quantidades e relatam disponibilidade intermitente.": [
    "Sources report different amounts and intermittent availability.",
    "Las fuentes indican cantidades distintas y señalan disponibilidad intermitente."
  ],
  "As listas divergem sobre a disponibilidade atual.": [
    "The lists disagree on current availability.",
    "Las listas discrepan sobre la disponibilidad actual."
  ],
  "Uma lista aponta 2 de dezembro como prazo. Horário e prazo oficiais não foram localizados.": [
    "One list gives December 2 as the deadline. An official date and time could not be found.",
    "Una lista indica el 2 de diciembre como fecha límite. No se encontraron una fecha ni una hora oficiales."
  ]
};

export function localizedReward(value: string, locale: Locale) {
  const match = /^(\d[\d.]*)\s+(.+)$/.exec(value);
  const translation = locale === 'pt-BR' || !match ? undefined : rewards[match[2]]?.[locale === 'en' ? 0 : 1];
  if (!match || !translation) return { text: value, lang: 'pt-BR' };
  const amount = Number(match[1].replaceAll('.', ''));
  return { text: new Intl.NumberFormat(locale).format(amount) + ' ' + translation, lang: locale };
}

export function localizedCodeNote(value: string, locale: Locale) {
  const text = locale === 'pt-BR' ? undefined : notes[value]?.[locale === 'en' ? 0 : 1];
  return text ? { text, lang: locale } : { text: value, lang: 'pt-BR' };
}
