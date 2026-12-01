import assert from 'node:assert/strict';
import test from 'node:test';
import { adsterraDocument, adsterraFormat, adsterraFrameSandbox, adsterraUnits } from '../src/features/advertising/adsterra';
import { isAdsterraPlacement, selectAdProvider } from '../src/features/advertising/config';

test('o provedor exige seleção explícita, verificação e liberação da chave de emergência', () => {
  assert.equal(selectAdProvider(undefined, false, true, true), 'none');
  assert.equal(selectAdProvider('adsterra', true, true, true), 'none');
  assert.equal(selectAdProvider('adsterra', false, false, true), 'none');
  assert.equal(selectAdProvider('adsense', false, true, false), 'none');
  assert.equal(selectAdProvider('adsterra', false, true, true), 'adsterra');
  assert.equal(selectAdProvider('adsense', false, true, true), 'adsense');
});

test('os formatos são exclusivos conforme a largura disponível', () => {
  assert.equal(adsterraFormat('home', 299, true), null);
  assert.equal(adsterraFormat('home', 320, true), 'mobile');
  assert.equal(adsterraFormat('home', 727, true), 'mobile');
  assert.equal(adsterraFormat('home', 728, true), 'desktop');
  assert.equal(adsterraFormat('articleBody', 299, true), null);
  assert.equal(adsterraFormat('articleBody', 300, true), 'article');
  assert.equal(adsterraFormat('game', 728, true), 'native');
  for (const placement of ['home', 'articleBody', 'game'] as const) {
    assert.equal(adsterraFormat(placement, 1440, false), 'article');
  }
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

test('somente superfícies editoriais admitem Adsterra', () => {
  assert(isAdsterraPlacement('home') && isAdsterraPlacement('articleBody') && isAdsterraPlacement('game'));
  assert(!isAdsterraPlacement('calculatorGuide') && !isAdsterraPlacement('trackerGuide') && !isAdsterraPlacement('articleSidebar'));
});
