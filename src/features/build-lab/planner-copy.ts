import type { Locale } from '@/i18n/locales';

export const sheetCopy = {
  'pt-BR': {
    materials: 'Materiais', roster: 'Ver personagens', empty: 'As fichas de equipamentos deste jogo aguardam revisão. Consulte os personagens já cadastrados.',
    equipment: 'Equipamento', tracked: 'Progresso do plano', discs: 'Discos de Condução', material: 'Material acompanhado',
    add: 'Adicionar material', materialName: 'Nome do material', remove: 'Remover material', increase: 'Aumentar', decrease: 'Diminuir',
    manual: 'Acompanhamento manual', pending: 'Pendente de revisão', skill: 'Prioridade de habilidades', attributes: 'Atributos recomendados',
    alternative: 'Opção econômica', descriptor: 'A ficha separa os dados anunciados das escolhas de equipamento que você registra neste dispositivo.',
    announce: 'Equipamento associado ao anúncio oficial da versão.', reference: 'Equipamento de referência', history: 'Histórico de alterações',
    manualGear: 'Registre o equipamento que escolheu para este plano.', review: 'A fonte confirma o lançamento. A prioridade de investimento ainda aguarda revisão.',
    attributeNote: 'Os atributos principais e secundários dos discos dependem do conjunto e da função escolhidos.',
    altNote: 'Ainda estamos verificando alternativas compatíveis para este personagem.', ready: 'Pronto', missing: 'Pendente',
    select: 'Escolha uma ficha', image: 'Retrato conceitual', logged: 'registrados', revision: 'Revisão', owned: 'Obtido', needed: 'Necessário', left: 'Falta',
    custom: 'Adicione um material pelo nome que aparece no jogo. Defina a meta usando sua conta como referência.', game: 'Jogo', results: 'Fichas encontradas', search: 'Buscar por nome ou função', clear: 'Limpar filtros', all: 'Todas', noMatches: 'Nenhuma ficha corresponde aos filtros.',
    element: 'Atributo', rarity: 'Raridade', role: 'Especialidade', equipmentLabel: 'Equipamento escolhido', full: 'Ver ficha', adjustGoal: 'Defina uma meta para acompanhar o progresso.',
  },
  en: {
    materials: 'Materials', roster: 'View characters', empty: 'Equipment sheets for this game are awaiting review. Explore the characters already listed.',
    equipment: 'Equipment', tracked: 'Plan progress', discs: 'Drive Discs', material: 'Tracked material',
    add: 'Add material', materialName: 'Material name', remove: 'Remove material', increase: 'Increase', decrease: 'Decrease',
    manual: 'Manual tracking', pending: 'Pending review', skill: 'Skill priority', attributes: 'Recommended stats',
    alternative: 'Budget option', descriptor: 'The sheet separates announced details from the equipment choices you record on this device.',
    announce: 'Equipment listed in the official version announcement.', reference: 'Featured equipment', history: 'Change history',
    manualGear: 'Track the equipment you chose for this plan.', review: 'The source confirms the release. Investment priorities are still under review.',
    attributeNote: 'Drive Disc main stats and substats depend on the set and the role you choose.',
    altNote: 'Compatible alternatives for this character are still under review.', ready: 'Ready', missing: 'Pending',
    select: 'Choose a sheet', image: 'Concept portrait', logged: 'tracked', revision: 'Review', owned: 'Owned', needed: 'Required', left: 'Remaining',
    custom: 'Add a material using its in-game name. Set a target based on your account.', game: 'Game', results: 'Matching sheets', search: 'Search by name or role', clear: 'Clear filters', all: 'All', noMatches: 'No character sheet matches these filters.',
    element: 'Attribute', rarity: 'Rarity', role: 'Specialty', equipmentLabel: 'Selected equipment', full: 'View sheet', adjustGoal: 'Set a target to track your progress.',
  },
  es: {
    materials: 'Materiales', roster: 'Ver personajes', empty: 'Las fichas de equipamiento de este juego están en revisión. Consulta los personajes ya registrados.',
    equipment: 'Equipamiento', tracked: 'Progreso del plan', discs: 'Pistas de disco', material: 'Material en seguimiento',
    add: 'Añadir material', materialName: 'Nombre del material', remove: 'Quitar material', increase: 'Aumentar', decrease: 'Reducir',
    manual: 'Seguimiento manual', pending: 'Pendiente de revisión', skill: 'Prioridad de habilidades', attributes: 'Atributos recomendados',
    alternative: 'Opción económica', descriptor: 'La ficha distingue los datos anunciados de las elecciones de equipo que registras en este dispositivo.',
    announce: 'Equipo que figura en el anuncio oficial de la versión.', reference: 'Equipo de referencia', history: 'Historial de cambios',
    manualGear: 'Registra el equipo que has elegido para este plan.', review: 'La fuente confirma el lanzamiento. Las prioridades de inversión siguen en revisión.',
    attributeNote: 'Los atributos principales y secundarios de las pistas dependen del conjunto y de la función elegidos.',
    altNote: 'Las alternativas compatibles para este personaje siguen en revisión.', ready: 'Listo', missing: 'Pendiente',
    select: 'Elige una ficha', image: 'Retrato conceptual', logged: 'registrados', revision: 'Revisión', owned: 'Conseguido', needed: 'Necesario', left: 'Falta',
    custom: 'Añade un material con su nombre en el juego. Fija un objetivo según tu cuenta.', game: 'Juego', results: 'Fichas encontradas', search: 'Buscar por nombre o función', clear: 'Borrar filtros', all: 'Todas', noMatches: 'Ninguna ficha coincide con los filtros.',
    element: 'Atributo', rarity: 'Rareza', role: 'Especialidad', equipmentLabel: 'Equipo elegido', full: 'Ver ficha', adjustGoal: 'Fija un objetivo para seguir tu progreso.',
  },
} as const;

export function sheetName(id: string, name: string, locale: Locale) {
  return id === 'sunbringer' && locale !== 'pt-BR' ? 'Sunbringer' : name;
}
