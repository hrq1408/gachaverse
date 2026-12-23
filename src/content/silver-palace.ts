export const silverPalaceRatesSource = 'https://silverpalace.elementagames.com/en-us/newsDetail?id=376';

export const silverPalaceBanners = {
  character: { maximum: 100, increaseFrom: 66, lastChance: 30, base: 0.4, consolidated: 1.4, ticket: 'Judgement Shots', source: 'https://silverpalace.elementagames.com/en-us/newsDetail?id=256' },
  motive: { maximum: 80, increaseFrom: 66, lastChance: 14.4, base: 0.4, consolidated: 1.5, ticket: 'Deduction Shots', source: 'https://silverpalace.elementagames.com/en-us/newsDetail?id=292' },
} as const;

export const silverPalaceWelcomeSource = 'https://silverpalace.elementagames.com/en-us/newsDetail?id=316';
export const silverPalaceWelcomeMail = [
  { date: '2026-12-15', ticket: 'Judgement Shots' },
  { date: '2026-12-16', ticket: 'Deduction Shots' },
  { date: '2026-12-17', ticket: 'Judgement Shots' },
] as const;

export const silverPalaceRoster = [
  { name: 'Cinderella', rarity: 5, source: silverPalaceBanners.character.source },
  { name: 'Cynthia II', rarity: 5, source: 'https://www.gamespress.com/Silver-Palace-Officially-Launches-Today' },
  { name: 'Cordelia', rarity: 4, source: 'https://silverpalace.elementagames.com/ko-kr/newsDetail?id=244' },
  ...['Bentham', 'Argos', 'Firtho'].map(name => ({ name, rarity: 4, source: silverPalaceBanners.character.source })),
];

export type SilverBanner = keyof typeof silverPalaceBanners;

export function silverPalaceGuarantee(banner: SilverBanner, pity: number, available: number) {
  const { maximum } = silverPalaceBanners[banner];
  if (!Number.isSafeInteger(pity) || pity < 0 || pity >= maximum ||
      !Number.isSafeInteger(available) || available < 0) return null;
  const remaining = maximum - pity;
  return { remaining, shortage: Math.max(0, remaining - available) };
}
