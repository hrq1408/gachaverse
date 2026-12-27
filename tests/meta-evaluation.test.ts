import test from 'node:test';
import assert from 'node:assert/strict';
import { metaRoster, validateRoster } from '../src/features/build-lab/meta';
import { evaluateTeam, generateTeams, suggestReplacements } from '../src/features/build-lab/team-evaluation';
import { parseCollection, serializeCollection } from '../src/features/build-lab/collection';
import { readSlots } from '../src/features/build-lab/team-model';

const hsr = 'honkai-star-rail';
const core = ['acheron', 'pela', 'jiaoqiu', 'aventurine'];

test('catálogo rejeita IDs repetidos e mantém composições gravadas no formato anterior', () => {
  const { portrait, ...first } = metaRoster.find(row => row.id === 'sunbringer')!;
  assert(portrait);
  assert.throws(() => validateRoster([first, first]), /duplicado/);
  assert.deepEqual(readSlots('["sunbringer","robin","anby"]', 'zenless-zone-zero'), ['sunbringer','robin','anby']);
});

test('avaliação distingue equipe incompleta, inválida e sem cobertura nos quatro jogos', () => {
  assert.equal(evaluateTeam(hsr, ['acheron']).status, 'incomplete');
  assert.equal(evaluateTeam(hsr, ['acheron','zibai']).status, 'invalid');
  assert.equal(evaluateTeam(hsr, ['acheron','acheron']).status, 'invalid');
  assert.equal(evaluateTeam('wuthering-waves', ['rover-aero','rover-spectro','suisui']).status, 'invalid');
  assert.equal(evaluateTeam('zenless-zone-zero', ['kafka','robin','anby']).status, 'invalid');
  assert(evaluateTeam('zenless-zone-zero', ['sunbringer','robin','anby']).findings.some(row => row.id === 'anby-stun'));
  assert(evaluateTeam('wuthering-waves', ['suisui','yangyang-xuanling','sigrika']).findings.some(row => row.id === 'suisui-yangyang'));
  const geo = evaluateTeam('genshin-impact', ['zibai','linnea','kaeya','amber']);
  assert.equal(geo.status, 'preliminary');
  assert.equal(geo.scores?.rotation, undefined);
  assert(geo.findings.find(row => row.id === 'geo-resonance')?.text.es.includes('escudos'));
});

test('equipes de exemplo mostram critérios avaliados e lacunas sem penalizar dados ausentes', () => {
  const strong = evaluateTeam('zenless-zone-zero', ['zhu-yuan','nicole-demara','qingyi']);
  const weak = evaluateTeam('zenless-zone-zero', ['zhu-yuan','anby','robin']);
  assert(strong.findings.some(row => row.id === 'zhu-nicole'));
  assert(weak.findings.some(row => row.id === 'zhu-missing-support'));
  assert(suggestReplacements('zenless-zone-zero', ['zhu-yuan','anby','robin']).some(row => row.id === 'nicole-demara'));
  const waves = evaluateTeam('wuthering-waves', ['jiyan','mortefi','suisui']);
  assert.equal(waves.status, 'preliminary');
  assert.equal(waves.scores?.rotation, 100);
  assert.equal(evaluateTeam('wuthering-waves', ['aalto','chixia','taoqi']).score, null);
  assert.equal(evaluateTeam('genshin-impact', ['mitya','valeriy','kaeya','amber']).scores?.survival, 100);
  assert.equal(evaluateTeam('genshin-impact', ['amber','kaeya','traveler-geo','traveler-anemo']).status, 'invalid');
  assert(evaluateTeam(hsr, ['acheron','pela','asta','lynx']).findings.some(row => row.strength === 'gap'));
  assert(!evaluateTeam(hsr, ['acheron','pela','asta','lynx'], { acheron: 2 }).findings.some(row => row.strength === 'gap'));
});

test('heurística, substituições e geração usam apenas candidatos válidos e evidências documentadas', () => {
  const scored = evaluateTeam(hsr, core);
  assert.equal(scored.score, 100);
  assert(scored.findings.some(row => row.id === 'aventurine-shield'));
  const options = suggestReplacements(hsr, [...core.slice(0, 3), 'asta']);
  assert(options.some(option => option.id === 'aventurine' && option.after === 100 &&
    option.afterCoverage > option.beforeCoverage));
  assert.equal(generateTeams(hsr, new Set(core), ['acheron'], new Set()).length, 1);
  assert.equal(generateTeams(hsr, new Set(core), ['acheron'], new Set(['jiaoqiu'])).length, 0);
});

test('coleção versionada valida dados, jogo, nível e personagens disponíveis', () => {
  const entries = { acheron: { level: 80, upgrades: 2 } };
  assert.deepEqual(parseCollection(serializeCollection(hsr, entries), hsr), entries);
  assert.throws(() => parseCollection(serializeCollection(hsr, entries), 'genshin-impact'));
  assert.throws(() => parseCollection(serializeCollection(hsr, { robin: { level: 800, upgrades: 2 } }), hsr));
  assert.throws(() => parseCollection(serializeCollection('zenless-zone-zero', { kafka: { level: 1, upgrades: 0 } }), 'zenless-zone-zero'));
});

test('Acheron aceita outros aliados de Inexistência e o gerador considera o E2 salvo na coleção', () => {
  const welt = metaRoster.find(row => row.game === hsr && row.name === 'Welt')!.id;
  const party = ['acheron', welt, 'asta', 'hsr-1301'];
  const e0 = evaluateTeam(hsr, party);
  assert(e0.findings.some(row => row.id === 'acheron-missing-nihility'));
  const [e2] = generateTeams(hsr, new Set(party), ['acheron'], new Set(), { acheron:2 });
  assert(e2.findings.some(row => row.id === 'acheron-e2'));
  assert(e2.findings.some(row => row.id === 'gallagher-mark-healing'));
  assert(e2.findings.some(row => row.id === 'gallagher-healing-build' && row.strength === 'conditional'));
  assert(!e2.findings.some(row => row.id === 'acheron-missing-nihility'));
  assert(evaluateTeam(hsr, ['acheron',welt,'pela','hsr-1301']).findings.some(row => row.id === 'acheron-trace'));
});

test('formações de início recebem explicações específicas e o gerador respeita a coleção', () => {
  const fixtures = [
    ['honkai-star-rail', ['hsr-1001','hsr-1002','hsr-8001','asta'], 'march-starter'],
    ['genshin-impact', ['amber','kaeya','traveler-anemo','gi-10000006'], 'amber-kaeya-melt'],
    ['zenless-zone-zero', ['anby','nicole-demara','billy-kid'], 'starter-hares'],
    ['wuthering-waves', ['rover-spectro','baizhi','yangyang'], 'baizhi-starter'],
  ] as const;
  for (const [game, members, finding] of fixtures) {
    const team = evaluateTeam(game, [...members]);
    assert.equal(team.status, 'preliminary', game);
    assert(team.findings.some(item => item.id === finding), game);
    assert.equal(generateTeams(game, new Set(members), [members[0]], new Set()).length, 1);
  }
});

test('prioriza parceiros documentados para iniciantes mesmo em coleções grandes', () => {
  const members = ['hsr-1001','hsr-1002','hsr-8001','asta'];
  const extras = metaRoster.filter(entry => entry.game === hsr && entry.availability === 'released' &&
    !members.includes(entry.id) && !['aventurine','hsr-1301','acheron','pela','jiaoqiu'].includes(entry.id))
    .map(entry => entry.id).sort().slice(0, 30);
  assert(extras.length > 20);
  const teams = generateTeams(hsr, new Set([...extras, ...members]), [members[0]], new Set());
  assert(teams.some(team => team.findings.some(item => item.id === 'march-starter')));
});
