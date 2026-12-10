import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { prepareRevision, readRevisionVerdict } from '../scripts/editorial-engine/revise-existing';

const slug = 'genshin-impact-cross-save';
const documents = {
  'pt-BR': readFileSync('content/artigos/' + slug + '.md', 'utf8'),
  en: readFileSync('content/traducoes/en/' + slug + '.md', 'utf8'),
  es: readFileSync('content/traducoes/es/genshin-impact-guardado-cruzado.md', 'utf8'),
};
const base = Object.fromEntries(Object.entries(documents).map(([lang, raw]) =>
  [lang, createHash('sha256').update(raw.replace(/\r\n/g, '\n')).digest('hex')]));
const proposal = {
  slug, base, reason: 'Explica a conferência dos vínculos antes de tentar recuperar o progresso.',
  conflicts: false, imageRights: 'unchanged',
  evidence: [
    { url: 'https://support.hoyoverse.com/hc/en-us/articles/49686152994457-How-to-synchronize-game-data-across-platforms',
      title: 'HoYoverse — cross-save', claim: 'Use a conta original.', finding: 'A central indica confirmar a conta no aparelho principal.' },
    { url: 'https://support.hoyoverse.com/hc/en-us/articles/48105391827865-What-should-I-do-if-my-game-progress-is-reset-after-logging-in',
      title: 'HoYoverse — recuperação de progresso', claim: 'Confira o vínculo.', finding: 'A central explica que métodos de acesso distintos podem levar a contas diferentes.' },
  ],
  edits: {
    'pt-BR': { after: 'Compare os vínculos em Configurações > Conta antes de iniciar a recuperação.' },
    en: { after: 'Compare your account links in Settings > Account before starting recovery.' },
    es: { after: 'Compara las vinculaciones en Ajustes > Cuenta antes de iniciar la recuperación.' },
  },
};
const date = '2026-12-10';

test('revisão trilíngue preserva slugs, publicação e links e atualiza a revisão no dia da mudança', () => {
  const { next } = prepareRevision(proposal, documents, date);
  assert.match(next['pt-BR'], /publicacao: 2026-11-26/);
  assert.match(next['pt-BR'], /atualizacao: 2026-12-10/);
  for (const lang of ['pt-BR', 'en', 'es'] as const) {
    const field = (source: string) => /^slug:.*$/m.exec(source)?.[0].replace(/["']/g, '');
    assert.equal(field(next[lang]), field(documents[lang]));
    const links = (source: string) => [...source.matchAll(/\]\(([^)]+)\)/g)].map(match => match[1]);
    assert.deepEqual(links(next[lang]), links(documents[lang]));
  }
});

test('rejeita revisão duplicada mesmo após recalcular os hashes', () => {
  const { next } = prepareRevision(proposal, documents, date);
  const nextBase = Object.fromEntries(Object.entries(next).map(([lang, raw]) =>
    [lang, createHash('sha256').update(raw).digest('hex')]));
  assert.throws(() => prepareRevision({ ...proposal, base: nextBase }, next, date), /duplicada/);
});

test('rejeita hash desatualizado de uma tradução', () => {
  assert.throws(() => prepareRevision(proposal, { ...documents, es: documents.es + ' Mudança concorrente.' }, date), /Hash desatualizado: es/);
});

test('rejeita tradução ausente, fontes insuficientes ou conflitantes, e números diferentes entre idiomas', () => {
  assert.throws(() => prepareRevision(proposal, { ...documents, en: undefined }, date), /Tradução ausente/);
  assert.throws(() => prepareRevision({ ...proposal, evidence: proposal.evidence.slice(0, 1) }, documents, date));
  assert.throws(() => prepareRevision({ ...proposal, evidence: [proposal.evidence[0], proposal.evidence[0]] }, documents, date), /distintas/);
  assert.throws(() => prepareRevision({ ...proposal, conflicts: true }, documents, date));
  assert.throws(() => prepareRevision({ ...proposal, imageRights: 'uncertain' }, documents, date));
  assert.throws(() => prepareRevision({
    ...proposal, edits: { ...proposal.edits, es: { after: 'Compara 2 vinculaciones antes de iniciar la recuperación.' } },
  }, documents, date), /correspondência factual/);
});

test('retenção exige diagnóstico específico e hash do pacote revisado', () => {
  const sha256 = 'a'.repeat(64);
  const hold = { decision: 'hold', sha256, category: 'fonte-insuficiente',
    reason: 'O anúncio não comprova o prazo.', claim: 'A data da recompensa.',
    evidenceNeeded: 'Comunicado oficial com o prazo e o fuso.' };
  assert.deepEqual(readRevisionVerdict(hold, sha256), hold);
  assert.throws(() => readRevisionVerdict({ decision: 'hold', sha256 }, sha256));
  assert.throws(() => readRevisionVerdict(hold, 'b'.repeat(64)), /outro pacote/);
});