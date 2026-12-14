import assert from 'node:assert/strict';
import { test } from 'node:test';
import { offersFor, readOfferConfig, visibleOffers } from '../src/features/partners/catalog';
import { readSupportConfig } from '../src/features/support/config';

const verificationTime = Date.parse('2026-12-14T12:00:00Z');
const topUp = {
  id: 'nuuvem-genshin', title: 'Cristais Gênesis', partner: 'Nuuvem', description: 'Ativação no jogo com Pix.',
  url: 'https://example.com/afiliado', relationship: 'afiliado', category: 'recarga', game: 'genshin-impact',
  authorizationUrl: 'https://example.com/autorizacao', approved: true,
  terms: { productId: 'cristais', partnerUrl: 'https://example.com/', sourceUrl: 'https://example.com/produto',
    approvalUrl: 'https://example.com/programa', regions: ['global'], currency: 'BRL',
    approvedOn: '2026-12-01', verifiedOn: '2026-12-11', startsAt: '2026-12-01T00:00:00Z', expiresAt: '2027-01-01T00:00:00Z' },
};

test('recargas pertencem a um jogo do catálogo e saem da configuração do build', () => {
  assert.deepEqual(readOfferConfig(undefined), []);
  assert.deepEqual(readOfferConfig('  '), []);
  assert.throws(() => readOfferConfig('[{'), /JSON válido/);
  const offers = visibleOffers(true, readOfferConfig(JSON.stringify([topUp])), verificationTime);
  assert.equal(offersFor(offers, { game: 'genshin-impact', locale: 'pt-BR' }).length, 1);
  assert.equal(offersFor(offers, { game: 'genshin-impact', locale: 'en' }).length, 0);
  assert.equal(offersFor(offers, { game: 'honkai-star-rail', locale: 'pt-BR' }).length, 0);
  assert.equal(offersFor(offers, { locale: 'pt-BR' }).length, 0);
  assert.equal(offersFor(visibleOffers(true, [{ ...topUp, locales: ['pt-BR', 'en'], copy: { en: { title: 'Crystals', description: 'In-game top-up' } } }], verificationTime), { game: 'genshin-impact', locale: 'en' }).length, 1);
  assert.deepEqual(visibleOffers(false, [topUp]), []);
  assert.deepEqual(visibleOffers(true, [{ ...topUp, terms: undefined }]), []);
  assert.deepEqual(visibleOffers(true, [topUp], Date.parse(topUp.terms.expiresAt)), []);
  assert.deepEqual(offersFor(visibleOffers(true, [{ ...topUp, terms: { ...topUp.terms, regions: ['BR'] } }], verificationTime), { game: 'genshin-impact', locale: 'pt-BR' }), []);
  assert.throws(() => visibleOffers(true, [{ ...topUp, game: undefined }]), /jogo/);
  assert.throws(() => visibleOffers(true, [{ ...topUp, game: 'jogo-inexistente' }]));
});

test('o apoio só aparece ligado e aceita apenas HTTPS e a chave aleatória do Pix', () => {
  assert.equal(readSupportConfig({ enabled: 'false', url: 'https://apoia.se/gachaverse' }), null);
  assert.deepEqual(readSupportConfig({ enabled: 'true', url: 'https://apoia.se/gachaverse' }),
    { url: 'https://apoia.se/gachaverse', platform: 'Apoia.se', pixKey: undefined });
  assert.equal(readSupportConfig({ enabled: 'true', url: 'https://ko-fi.com/gachaverse' })?.platform, 'Ko-fi');
  const pixKey = '123e4567-e89b-42d3-a456-426614174000';
  assert.equal(readSupportConfig({ enabled: 'true', pixKey: pixKey.toUpperCase() })?.pixKey, pixKey);
  assert.throws(() => readSupportConfig({ enabled: 'true', pixKey: '12345678901' }), /chave aleatória/);
  assert.throws(() => readSupportConfig({ enabled: 'true', pixKey: 'pessoa@example.com' }), /chave aleatória/);
  assert.throws(() => readSupportConfig({ enabled: 'true', url: 'http://apoia.se/gachaverse' }));
  assert.throws(() => readSupportConfig({ enabled: 'true' }), /SUPPORT_URL ou SUPPORT_PIX_KEY/);
});
