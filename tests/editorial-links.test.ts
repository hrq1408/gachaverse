import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateEditorialLinks } from '../scripts/editorial-engine/publish-daily';

const copy = (href: string) => ({
  slug: 'exemplo', title: 'Exemplo', description: 'Exemplo editorial', alt: 'Exemplo',
  intro: 'Leia [o guia](' + href + ').',
  sections: [{ title: 'Detalhes', body: 'Texto de teste.' }],
});

test('preflight reproduz a restrição do carregador de traduções', () => {
  const path = '/en/guides/genshin-impact-7-3-banners-events/';
  assert.throws(() => validateEditorialLinks(copy(path), 'en'), /Link interno/);
  assert.doesNotThrow(() => validateEditorialLinks(copy('https://gachaversehub.com' + path), 'en'));
});

test('preflight rejeita URLs inexistentes mesmo com origem absoluta', () => {
  assert.throws(() => validateEditorialLinks(copy('https://gachaversehub.com/es/guias/inexistente/'), 'es'), /Link interno/);
  assert.throws(() => validateEditorialLinks(copy('/artigos/inexistente/'), 'pt-BR'), /Link interno/);
  assert.doesNotThrow(() => validateEditorialLinks(copy('/es/calculadora-pity/'), 'es'));
});
