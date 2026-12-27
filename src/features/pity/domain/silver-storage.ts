import { silverPalaceGuarantee, type SilverBanner } from '@/content/silver-palace';

export type SilverPlan = { pity: string; available: string };
export type SilverPlans = Record<SilverBanner, SilverPlan>;

export function restoreSilverPlans(raw: string): SilverPlans {
  let saved: Partial<Record<SilverBanner, unknown>> | undefined;
  try { saved = JSON.parse(raw); } catch { /* Keep defaults for invalid JSON. */ }

  function restore(banner: SilverBanner): SilverPlan {
    const plan = saved?.[banner];
    if (plan && typeof plan === 'object' && 'pity' in plan && 'available' in plan &&
        typeof plan.pity === 'string' && typeof plan.available === 'string' &&
        /^\d+$/.test(plan.pity) && /^\d+$/.test(plan.available) &&
        silverPalaceGuarantee(banner, Number(plan.pity), Number(plan.available))) {
      return { pity: plan.pity, available: plan.available };
    }
    return { pity: '0', available: '0' };
  }

  return { character: restore('character'), motive: restore('motive') };
}
