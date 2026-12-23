import type { GameRules } from '../domain/calculation';

export const genshinCharacters: GameRules = {
  id: 'genshin-impact', name: 'Genshin Impact', currency: 'Gemas Essenciais',
  currencySingular: 'Gema Essencial', tickets: 'Destinos Entrelaçados', cost: 160,
  banners: [{ id: 'character-event-wish', label: 'Oração de Evento de Personagem', hardPity: 90, baseRate: 0.006 }],
};

export const genshinCharacterCopy = {
  'pt-BR': {
    title: 'Planejador de personagens de Genshin Impact',
    scope: 'Use o histórico das Orações de Evento de Personagem. Os dois eventos compartilham o contador e a garantia. Cada cinco estrelas reinicia o contador.',
    source: 'Regras de garantia da HoYoverse',
    available: 'Orações disponíveis', missing: 'Orações adicionais necessárias',
    progress: 'Orações disponíveis para cobrir a garantia',
    covered: (a: number, b: number) => a + ' de ' + b + ' Orações cobertas',
    currency: 'adicionais',
  },
  en: {
    title: 'Genshin Impact character wish planner',
    scope: 'Use your Character Event Wish history. Both character event banners share pity and the featured guarantee. Each 5-star resets pity.',
    source: 'HoYoverse guarantee rules',
    available: 'Wishes available', missing: 'Additional wishes needed',
    progress: 'Wishes available toward the guarantee',
    covered: (a: number, b: number) => a + ' of ' + b + ' wishes covered',
    currency: 'needed',
  },
  es: {
    title: 'Planificador de personajes de Genshin Impact',
    scope: 'Usa el historial del gachapón promocional de personaje. Ambos gachapones de personaje comparten contador y garantía. Cada cinco estrellas reinicia el contador.',
    source: 'Reglas de garantía de HoYoverse',
    available: 'Deseos disponibles', missing: 'Deseos adicionales necesarios',
    progress: 'Deseos disponibles para cubrir la garantía',
    covered: (a: number, b: number) => a + ' de ' + b + ' deseos cubiertos',
    currency: 'adicionales',
  },
} as const;
