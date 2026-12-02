import type { Locale } from '@/i18n/locales';

const help = {
  'pt-BR': {
    label: 'Como interpretar a ficha',
    terms: [
      ['Elemento', 'Identifica o tipo de dano da personagem. Use esse campo para comparar imunidades ou fraquezas no modo que você vai jogar.'],
      ['Especialidade', 'É a classificação oficial do agente. Ajuda a identificar seu papel, mas a rotação depende do kit e da equipe.'],
      ['Motor-W e Discos', 'O Motor-W é um equipamento. Os seis Discos trazem atributos principais e secundários. Marque cada peça quando preparar o equipamento para este plano.'],
    ],
    sunbringer: 'Na fase I da 3.4, Alvorada e seu Motor-W estão em canais limitados separados. A audição permite experimentar a agente a partir do nível 8 de Interlaço, após desbloquear Eventos.',
    robin: 'Na Visita Especial, Robin vem com suprimentos até o nível 40 e seis Discos com atributos principais recomendados. Resgate o pacote e confira as peças antes de gastar materiais.',
  },
  en: {
    label: 'How to read this profile',
    terms: [
      ['Element', 'Shows the character’s damage type. Use it to check weaknesses or immunities in the mode you plan to play.'],
      ['Specialty', 'The agent’s official class helps explain their role. The team and skill kit determine the rotation.'],
      ['W-Engine and Drive Discs', 'The W-Engine is a piece of equipment. Each of the six Drive Discs has main and secondary stats. Check off each piece as you prepare it for the plan.'],
    ],
    sunbringer: 'In Phase I of 3.4, Sunbringer and her W-Engine are in separate limited channels. Try her audition at Inter-Knot Level 8 once Events are unlocked.',
    robin: 'Special Visitor includes Robin, supplies to reach level 40, and six Drive Discs with recommended main stats. Claim the package and check the pieces before spending materials.',
  },
  es: {
    label: 'Cómo interpretar la ficha',
    terms: [
      ['Elemento', 'Indica el tipo de daño del personaje. Úsalo para comprobar debilidades o inmunidades en el modo que vas a jugar.'],
      ['Especialidad', 'La clase oficial ayuda a entender la función del agente. El equipo y las habilidades determinan la rotación.'],
      ['Amplificador y pistas de disco', 'El amplificador ocupa un espacio de equipo. Las seis pistas tienen atributos principales y secundarios. Marca cada pieza a medida que la prepares.'],
    ],
    sunbringer: 'En la fase I de la 3.4, Dama del Albor y su amplificador están en canales limitados distintos. Prueba a la agente al alcanzar el nivel de proxy 8 y desbloquear Eventos.',
    robin: 'Visita especial incluye a Robin, materiales para subirla al nivel 40 y seis pistas con atributos principales recomendados. Reclama el paquete y revisa las piezas antes de gastar recursos.',
  },
} as const;

export function ProfileHelp({ locale, character, source, sourceLabel }: {
  locale: Locale;
  character: string;
  source: string;
  sourceLabel: string;
}) {
  const copy = help[locale];
  const advice = character === 'sunbringer' ? copy.sunbringer : character === 'robin' ? copy.robin : '';
  return <details>
    <summary>{copy.label}</summary>
    <dl>{copy.terms.map(([term, explanation]) => <div key={term}><dt><strong>{term}</strong></dt><dd>{explanation}</dd></div>)}</dl>
    {advice && <p>{advice} <a href={source}>{sourceLabel}</a>.</p>}
  </details>;
}
