import type { Locale } from '@/i18n/locales';

const notes = {
  meta: {
    'pt-BR': ['Como interpretar a avaliação', 'Comece escolhendo o jogo e os personagens que você possui. Compare a equipe atual com uma substituição e leia as interações antes de olhar a pontuação.', 'Por exemplo, se a troca remover a única fonte de proteção, compare o ganho de sinergia com o risco em lutas longas.', 'A avaliação cobre os critérios documentados. Um critério desconhecido não reduz a nota e uma avaliação parcial não prevê o resultado da luta.'],
    en: ['How to read the evaluation', 'Choose the game and the characters you own. Compare your current team with a substitution and read the interactions before checking the score.', 'For example, if a swap removes your only source of protection, weigh the synergy gain against the risk in longer fights.', 'The evaluation covers documented criteria. Unknown criteria do not lower the score, and a partial assessment cannot predict a fight.'],
    es: ['Cómo interpretar la evaluación', 'Elige el juego y los personajes que tienes. Compara tu equipo actual con una sustitución y lee las interacciones antes de mirar la puntuación.', 'Por ejemplo, si pierdes tu única fuente de protección, compara la mejora de sinergia con el riesgo en combates largos.', 'La evaluación cubre los criterios documentados. Los criterios desconocidos no reducen la puntuación y una evaluación parcial no predice el resultado.'],
  },
  planet: {
    'pt-BR': ['Como planejar sua próxima sessão', 'Use a coleção para marcar itens já encontrados e consulte as fontes nos guias antes de planejar uma atividade.', 'Por exemplo, confira o que já registrou e selecione uma atividade que ainda esteja ao seu alcance antes de gastar recursos em uma oferta.', 'As listas registram informações verificadas e podem ter lacunas. Seu progresso fica no navegador e não é sincronizado com o jogo.'],
    en: ['How to plan your next session', 'Mark items you have found in the collection and check the guide sources before planning an activity.', 'For example, review what you have already logged and pick an activity you can access before spending resources on an offer.', 'These lists track verified information and may have gaps. Progress is stored in your browser and does not sync with the game.'],
    es: ['Cómo planificar tu próxima sesión', 'Marca en la colección los objetos que ya encontraste y consulta las fuentes de las guías antes de planificar una actividad.', 'Por ejemplo, revisa tu registro y elige una actividad disponible antes de gastar recursos en una oferta.', 'Las listas recogen información verificada y pueden tener lagunas. El progreso se guarda en el navegador y no se sincroniza con el juego.'],
  },
  codes: {
    'pt-BR': ['Como conferir um código de resgate', 'Confira o jogo, a fonte e a data da última verificação. Copie o código e abra o canal oficial de resgate.', 'Se um código estiver em verificação e não mostrar prazo, confira o anúncio de origem antes de contar com a recompensa. Se o jogo confirmar o resgate, marque o código como usado neste navegador.', 'Validade desconhecida não significa código ativo. Conta, servidor e regras da campanha podem impedir o resgate.'],
    en: ['How to check a redemption code', 'Check the game, source and last verification date. Copy the code and open the official redemption channel.', 'When a code is under review and has no deadline, check the original announcement before counting on the reward. Once the game confirms redemption, mark the code as used in this browser.', 'An unknown expiration date does not imply an active code. Account, server and campaign rules can prevent redemption.'],
    es: ['Cómo comprobar un código de canje', 'Comprueba el juego, la fuente y la última fecha de verificación. Copia el código y abre el canal oficial de canje.', 'Si un código está en revisión y no tiene fecha límite, consulta el anuncio original antes de contar con la recompensa. Cuando el juego confirme el canje, márcalo como usado en este navegador.', 'Un plazo desconocido no confirma que el código esté activo. La cuenta, el servidor y las reglas de la campaña pueden impedir el canje.'],
  },
} as const;

export function ToolMethodology({ tool, locale }: { tool: keyof typeof notes; locale: Locale }) {
  const [title, method, example, limitations] = notes[tool][locale];
  return <section className="prose mt-8" aria-labelledby={`${tool}-methodology`}>
    <h2 id={`${tool}-methodology`}>{title}</h2>
    <p>{method}</p><p>{example}</p><p>{limitations}</p>
  </section>;
}
