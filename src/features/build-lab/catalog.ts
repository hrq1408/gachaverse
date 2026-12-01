import { z } from 'zod';
import records from '../../../content/characters/catalog.json';

const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const label = z.string().trim().min(1);
const characterSchema = z.object({
  id, game: z.enum(['zenless-zone-zero', 'genshin-impact', 'honkai-star-rail', 'wuthering-waves']),
  name: label, rarity: label, attribute: label, specialty: label, version: z.string().regex(/^\d+\.\d+$/),
  reviewedOn: z.iso.date(), engine: label, guide: id, banner: id,
  sources: z.array(z.url({ protocol: /^https$/ })).nonempty(), availability: label, teamNote: label,
}).strict();

export type BuildCharacter = z.infer<typeof characterSchema>;
export const buildCharacters = z.array(characterSchema).parse(records);
if (new Set(buildCharacters.map(row => row.game + '/' + row.id)).size !== buildCharacters.length) {
  throw new Error('Personagem duplicado no Build Lab.');
}
export const characterPath = (row: Pick<BuildCharacter, 'game' | 'id'>) => '/jogos/' + row.game + '/personagens/' + row.id + '/';
export const buildLabPath = '/ferramentas/build-lab/';
export const discSlots = [1, 2, 3, 4, 5, 6] as const;
export const plans = ['economica', 'premium', 'personalizada'] as const;
export const planNames = { economica: 'Econômica', premium: 'Premium', personalizada: 'Personalizada' } as const;
const materialCount = z.number().int().min(0).max(99999);
export const planSchema = z.object({
  discs: z.array(z.boolean()).length(discSlots.length),
  engine: z.boolean(),
  owned: materialCount,
  goal: materialCount,
}).strict();

export type BuildPlan = z.infer<typeof planSchema>;
export const emptyPlan = (): BuildPlan => ({ discs: discSlots.map(() => false), engine: false, owned: 0, goal: 0 });
export const remainingMaterials = ({ goal, owned }: BuildPlan) => Math.max(0, goal - owned);
export const completedDiscs = (plan: BuildPlan) => plan.discs.filter(Boolean).length;

export const characterHistory = buildCharacters.map(character => ({
  version: character.version,
  date: character.reviewedOn,
  character: character.id,
  field: 'Equipamento anunciado',
  previous: 'Sem registro',
  current: character.engine,
  reason: 'Inclusão do equipamento anunciado no canal da versão.',
  status: 'confirmado',
  source: character.sources[0],
}));
