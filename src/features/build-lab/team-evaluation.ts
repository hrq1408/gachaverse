import { metaRoster, teamSize, type MetaGame } from './meta';
import { variantGroup } from './team-model';

import { axes, type Context, type Finding, type Rule } from './evaluation-rules/schema';
import honkai_star_rail from './evaluation-rules/honkai-star-rail';
import genshin_impact from './evaluation-rules/genshin-impact';
import zenless_zone_zero from './evaluation-rules/zenless-zone-zero';
import wuthering_waves from './evaluation-rules/wuthering-waves';

export { axes };

const rules: Record<MetaGame, Rule[]> = {
  'honkai-star-rail': honkai_star_rail,
  'genshin-impact': genshin_impact,
  'zenless-zone-zero': zenless_zone_zero,
  'wuthering-waves': wuthering_waves,
};

const roster = Object.fromEntries(Object.keys(teamSize).map(game => [
  game, new Set(metaRoster.filter(row => row.game === game && row.availability === 'released').map(row => row.id)),
])) as Record<MetaGame, Set<string>>;
const reviewed = new Set(['acheron','pela','jiaoqiu','aventurine']);
export function evaluateTeam(game: MetaGame, selection: string[], upgrades: Context['upgrades'] = {}) {
  const ids = selection.filter(Boolean);
  const team = { ids: new Set(ids), upgrades };
  if (ids.length > teamSize[game] || new Set(ids.map(variantGroup)).size !== ids.length ||
    ids.some(id => !roster[game].has(id))) {
    return { status: 'invalid' as const, findings: [], scores: null, score: null };
  }

  const findings = rules[game].filter(rule => rule.when(team)).map(rule => rule.finding);
  if (ids.length !== teamSize[game]) return { status: 'incomplete' as const, findings, scores: null, score: null };
  if (!findings.length) {
    return { status: 'insufficient' as const, findings, scores: null, score: null };
  }
  const scores: Partial<Record<typeof axes[number], number>> = {};
  let passed = 0;
  let checks = 0;
  for (const axis of axes) {
    const matches = findings.filter(item => item.axis === axis && item.strength !== 'conditional');
    if (!matches.length) continue;
    const count = matches.filter(item => item.strength === 'positive').length;
    scores[axis] = Math.round(100 * count / matches.length);
    passed += count;
    checks += matches.length;
  }
  if (!checks) return { status: 'insufficient' as const, findings, scores: null, score: null };
  const ratings = Object.values(scores);
  const score = Math.round(100 * passed / checks);
  const complete = game === 'honkai-star-rail' && ids.every(id => reviewed.has(id)) && ratings.length === axes.length;
  return { status: complete ? 'scored' as const : 'preliminary' as const, findings, scores, score, passed, checks };
}

export function suggestReplacements(game: MetaGame, slots: string[], upgrades: Context['upgrades'] = {}, allowed?: ReadonlySet<string>) {
  const before = evaluateTeam(game, slots, upgrades);
  if (before.status === 'invalid' || before.status === 'incomplete') return [];
  const evidenceIds = candidates[game];
  return slots.flatMap((removed, index) => [...evidenceIds].flatMap(id => {
    if (slots.includes(id) || (allowed && !allowed.has(id))) return [];
    const next = slots.map((value, position) => position === index ? id : value);
    const result = evaluateTeam(game, next, upgrades);
    if (result.status === 'invalid') return [];
    const added = result.findings.filter(item => item.strength !== 'gap' && !before.findings.some(previous => previous.id === item.id));
    const lost = before.findings.some(item => item.strength !== 'gap' && !result.findings.some(current => current.id === item.id));
    return added.length && !lost ? [{ removed, id, next, before: before.score, after: result.score,
      beforeCoverage: Object.keys(before.scores ?? {}).length, afterCoverage: Object.keys(result.scores ?? {}).length, added }] : [];
  })).sort((a, b) => (b.after ?? 0) - (a.after ?? 0) || b.added.length - a.added.length).slice(0, 4);
}

const candidates = {
  'honkai-star-rail': new Set([...reviewed, 'hsr-1301', 'hsr-1001', 'hsr-1002', 'hsr-8001']),
  'genshin-impact': new Set(['zibai','linnea','valeriy','mitya','amber','kaeya','traveler-anemo','gi-10000006']),
  'zenless-zone-zero': new Set(['anby','sunbringer','nicole-demara','qingyi','zhu-yuan','billy-kid']),
  'wuthering-waves': new Set(['suisui','yangyang-xuanling','hsin','suoming','mortefi','jiyan','rover-spectro','baizhi','yangyang']),
} satisfies Record<MetaGame, Set<string>>;

export function generateTeams(game: MetaGame, available: ReadonlySet<string>, required: string[], excluded: ReadonlySet<string>, upgrades: Context['upgrades'] = {}) {
  const pool = [...available].filter(id => roster[game].has(id) && !excluded.has(id));
  const supported = [...pool].sort((a, b) =>
    Number(candidates[game].has(b)) - Number(candidates[game].has(a)) || a.localeCompare(b));
  if (required.some(id => !pool.includes(id))) return [];
  let iterations = 0;
  const results: { slots: string[]; score: number; coverage: number; findings: Finding[] }[] = [];
  function explore(slots: string[], from: number) {
    if (++iterations > 450) return;
    if (slots.length === teamSize[game]) {
      const evaluation = evaluateTeam(game, slots, upgrades);
      if (evaluation.score !== null) results.push({ slots, score: evaluation.score,
        coverage: Object.keys(evaluation.scores ?? {}).length, findings: evaluation.findings });
      return;
    }
    for (let index = from; index < Math.min(supported.length, 20) && iterations < 450; index++) {
      const id = supported[index];
      if (!slots.includes(id)) explore([...slots, id], index + 1);
    }
  }
  explore([...new Set(required)], 0);
  return results.sort((a, b) => b.coverage - a.coverage || b.score - a.score).slice(0, 5);
}
