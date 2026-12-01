import assert from 'node:assert/strict';
import test from 'node:test';
import { adsterraDocument, adsterraFormat, adsterraFrameSandbox, adsterraUnits } from '../src/features/advertising/adsterra';
import { parseAdsterraPilotPaths, selectAdProvider } from '../src/features/advertising/config';

test('o provedor exige seleção explícita, verificação e liberação da chave de emergência', () => {
  assert.equal(selectAdProvider(undefined, false, true, true), 'none');
  assert.equal(selectAdProvider('adsterra', true, true, true), 'none');
  assert.equal(selectAdProvider('adsterra', false, false, true), 'none');
  assert.equal(selectAdProvider('adsense', false, true, false), 'none');
  assert.equal(selectAdProvider('adsterra', false, true, true), 'adsterra');
  assert.equal(selectAdProvider('adsense', false, true, true), 'adsense');
});

test('os formatos são exclusivos conforme a largura disponível', () => {
  assert.equal(adsterraFormat('home', 319), null);
  assert.equal(adsterraFormat('home', 320), 'mobile');
  assert.equal(adsterraFormat('home', 727), 'mobile');
  assert.equal(adsterraFormat('home', 728), 'desktop');
  assert.equal(adsterraFormat('articleBody', 299), null);
  assert.equal(adsterraFormat('articleBody', 300), 'article');
});

test('cada documento usa apenas sua unidade, com CSP e sandbox restritivos', () => {
  assert.equal(adsterraFrameSandbox, 'allow-scripts');
  for (const format of ['mobile', 'article', 'desktop'] as const) {
    const { key, width, height } = adsterraUnits[format];
    const html = adsterraDocument(format);
    assert(html.includes('window.atOptions=' + JSON.stringify({ key, format: 'iframe', height, width, params: {} })));
    assert(html.includes('data-cfasync="false" src="https://bauval.org/22/' + key + '"'));
    assert(html.includes("default-src 'none'") && html.includes("form-action 'none'"));
    assert.equal((html.match(/window.atOptions/g) ?? []).length, 1);
  }
  assert.match(adsterraDocument('native'), /<script async fetchpriority="high" data-cfasync="false"/);
  assert.match(adsterraDocument('native'), /container-37acfbfb28fb20123bea60d2184ddef8/);
});

test('piloto aceita apenas caminhos de artigos autorizados e falha fechado com entrada inválida', () => {
  assert.deepEqual([...parseAdsterraPilotPaths('/artigos/guia/, /en/guides/guide/, /es/guias/guia/, /artigos/guia/')], [
    '/artigos/guia/', '/en/guides/guide/', '/es/guias/guia/',
  ]);
  for (const path of ['/', '/ferramentas/warp-tracker/painel/', '/artigos/guia/?utm_source=x', 'https://gachaverse.pages.dev/artigos/guia/']) {
    assert.equal(parseAdsterraPilotPaths('/artigos/guia/,' + path).size, 0);
  }
  assert.equal(parseAdsterraPilotPaths(undefined).size, 0);
});
