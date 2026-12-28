import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { relative, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright-core';
import { checkSitemaps } from './check-sitemaps.mjs';
import { matchesPortalHtml } from './portal-html.mjs';

const tracker = 'https://gachaverse-tracker.pages.dev';
const portal = 'https://gachaversehub.com';
const mode = process.argv[2];
assert(['tracker', 'portal'].includes(mode));
function htmlMismatch(url, expected, served, headers) {
  const describe = body => ({
    sha256: createHash('sha256').update(body).digest('hex'),
    bytes: body.length,
    nextBuildId: /\\"b\\":\\"([A-Za-z0-9_-]{1,80})\\"/.exec(body.toString('utf8'))?.[1] ?? null,
  });
  const headerPatterns = {
    'cf-ray': /^[a-f0-9]+-[a-z0-9]+$/i,
    'cf-cache-status': /^[a-z_]{1,32}$/i,
    age: /^\d{1,12}$/,
    etag: /^(?:W\/)?"[A-Za-z0-9_./=-]{1,100}"$/,
  };
  const edge = {};
  for (const [key, pattern] of Object.entries(headerPatterns)) {
    const value = headers[key];
    if (value && pattern.test(value)) edge[key] = value;
  }
  // O corpo pode conter dados dinâmicos. Registre somente as assinaturas e os campos de borda conhecidos.
  return url + ' diverge do HTML do build. ' + JSON.stringify({ expected: describe(expected), served: describe(served), edge });
}

// Tempo esgotado ou conexão perdida entre o runner e o Cloudflare não é defeito do site:
// tenta de novo até três vezes. Status diferente de 200 continua reprovando na hora.
async function request(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, {redirect:'error',signal:AbortSignal.timeout(15000)});
      assert.equal(res.status,200,url);
      const body = await res.arrayBuffer();
      return new Response(body, {status: res.status, headers: res.headers});
    } catch (error) {
      const transient = error?.name === 'TimeoutError' || (error instanceof TypeError && error.message === 'fetch failed');
      if (!transient || attempt === 3) throw error;
      console.warn('Falha de rede em ' + url + ' (' + (error.cause?.code || error.name) + '), tentando de novo.');
      await delay(2000);
    }
  }
}
async function deployed(check) {
  for(let i=0;;i++) {
    try { return await check(); }
    catch(error) { if(i===14) throw error; await delay(4000); }
  }
}
async function verifyPortalRelease() {
  const probes = [
    ['/','index.html'],
    ['/__next._full.txt','__next._full.txt'],
    ['/jogos/zenless-zone-zero/','jogos/zenless-zone-zero/index.html'],
    ['/jogos/zenless-zone-zero/__next._full.txt','jogos/zenless-zone-zero/__next._full.txt'],
  ];
  const expected = await Promise.all(probes.map(async ([url, file]) => [url, await readFile('out/' + file)]));
  await deployed(async () => {
    // Normal, unversioned requests exercise the alias and its current caches.
    for (const [url, local] of expected) {
      const response = await request(portal + url);
      assert(Buffer.from(await response.arrayBuffer()).equals(local), url + ' diverge do build publicado');
    }
    const assets = (await readdir('out/_next/static/chunks')).filter(name => /\.(js|css)$/.test(name));
    assert(assets.length > 0, 'A exportação do portal precisa conter chunks.');
    for (let offset = 0; offset < assets.length; offset += 12) {
      const batch = await Promise.allSettled(assets.slice(offset, offset + 12).map(async name => {
        const url = portal + '/_next/static/chunks/' + name;
        const [response, local] = await Promise.all([request(url), readFile('out/_next/static/chunks/' + name)]);
        assert(Buffer.from(await response.arrayBuffer()).equals(local), name + ' diverge do build publicado');
      }));
      for (const result of batch) if (result.status === 'rejected') throw result.reason;
    }
  });
  console.log('Alias público conferido com o build: 4 respostas HTML/RSC e chunks JS/CSS.');
}

if (mode === 'portal') await verifyPortalRelease();
const browser = await chromium.launch({channel:process.env.BETA_BROWSER_CHANNEL || 'chrome', headless:true});
try {
  const context = await browser.newContext({serviceWorkers:'block'});
  const page = await context.newPage();
  const errors = [];
  if (mode === 'portal') await context.route(
    /^https:\/\/(?:[^/]+\.)?(?:bauval\.org|googlesyndication\.com)\//i,
    route => {
      errors.push('Requisição publicitária antes do consentimento: ' + new URL(route.request().url()).hostname);
      return route.abort();
    },
  );
  page.on('pageerror', err=>errors.push(err.message));
  if(mode==='tracker'){
    await deployed(async()=>{
      for(const f of ['app.js','app.css','index.html']){
        const res=await request(tracker+(f==='index.html'?'/':'/'+f)+'?build='+encodeURIComponent(process.env.GITHUB_SHA||'verify'));
        assert.deepEqual(Buffer.from(await res.arrayBuffer()),await readFile('tracker-out/'+f),f+' diverge do build');
      }
    });
    const outside = new Set();
    page.on('request', req=>{if(/^https?:/.test(req.url()) && new URL(req.url()).origin!==tracker)outside.add(new URL(req.url()).origin);});
    const response=await page.goto(tracker);
    assert.equal(response.status(),200);
    const h=await response.allHeaders();
    const csp=h['content-security-policy']||'';
    for(const directive of ["default-src 'none'","script-src 'self'","style-src 'self'","connect-src 'none'","frame-src 'none'","frame-ancestors 'none'","object-src 'none'","form-action 'none'","base-uri 'none'"])assert(csp.split(';').map(x=>x.trim()).includes(directive),directive);
    for(const [k,v] of Object.entries({'referrer-policy':'no-referrer','x-content-type-options':'nosniff','x-frame-options':'DENY'}))assert.equal(h[k]?.toLowerCase(),v.toLowerCase());
    console.log('HTTPS 200; CSP:',csp,'; referrer-policy:',h['referrer-policy'],'; nosniff; DENY');
    await page.getByRole('heading',{name:/Warp Tracker Beta/}).waitFor();
    const file={version:1,saltos:[{id:'10001',banner:'personagem',data:'2026-01-01T12:00:00Z',item:'Registro sintético de validação',estrelas:5}]};
    await page.getByLabel('Escolher JSON',{exact:true}).setInputFiles({name:'beta.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(file))});
    await page.getByRole('button',{name:'Confirmar importação'}).click();
    await page.getByText(file.saltos[0].item,{exact:true}).waitFor();
    await page.reload();await page.getByText(file.saltos[0].item,{exact:true}).waitFor();
    for (const [locale, label, journal] of [['en','EN','My journal'],['es','ES','Mi diario'],['pt-BR','PT','Meu diário']]) {
      await page.getByRole('link', { name: label, exact: true }).click();
      await page.waitForURL(tracker + (locale === 'pt-BR' ? '/' : '/?lang=' + locale));
      await page.getByRole('heading',{name:journal,exact:true}).waitFor();
      assert.equal(await page.locator('html').getAttribute('lang'), locale);
      await page.getByText(file.saltos[0].item,{exact:true}).waitFor();
    }
    await page.getByLabel('Formato de exportação').selectOption('GachaVerse 1');
    const downloaded=page.waitForEvent('download');
    await page.getByRole('button',{name:'Exportar conta'}).click();
    const download=await downloaded;
    assert.deepEqual(JSON.parse(await readFile(await download.path(),'utf8')),file);
    const dbs=page=>page.evaluate(async()=>(await indexedDB.databases()).map(db=>db.name));
    assert((await dbs(page)).includes('gachaverse-tracker'));
    const publicPage=await context.newPage();
    // Capture the tracker independently before the intentional portal request.
    assert.equal(outside.size,0,[...outside].join(','));
    await publicPage.goto(portal);assert(!(await dbs(publicPage)).includes('gachaverse-tracker'));await publicPage.close();
    await page.getByRole('button',{name:'Excluir conta local'}).click();
    await page.getByRole('button',{name:/Confirmar exclusão de/}).click();
    await page.getByText('Seu diário começa com um arquivo').waitFor();
    await page.reload();await page.getByText('Seu diário começa com um arquivo').waitFor();
    await page.getByRole('button',{name:'Abrir demonstração'}).click();
    await page.getByRole('heading',{name:/Estimativa beta/}).waitFor();
    for(const width of [320,390,768,1440]){
      await page.setViewportSize({width,height:900});
      await page.waitForFunction(w => innerWidth === w && document.documentElement.scrollWidth <= w,width,{timeout:5000}).catch(async error => {
        console.error('Elementos além da largura',width,await page.evaluate(w=>Array.from(document.querySelectorAll('body *')).filter(el=>el.getBoundingClientRect().right>w+1).slice(0,12).map(el=>el.tagName+'.'+el.className),width));
        throw error;
      });
    }
    assert.equal(await page.locator('script:not([src="./app.js"]),iframe').count(),0);
    assert.deepEqual([...outside],[]);
    console.log('Importação, exportação, persistência, exclusão local, isolamento de origem e quatro larguras OK.');
  }else{
    const guide='/ferramentas/warp-tracker/';
    await deployed(async()=>assert((await (await request(portal+guide)).text()).includes(tracker+'/')));
    // O sitemap pode chegar à borda alguns segundos depois do HTML; espera como nas outras conferências.
    const sitemap=await deployed(()=>checkSitemaps(portal,page));

    // Estes guias perderam visibilidade em dezembro de 2026. Uma remoção
    // intencional precisa atualizar esta lista junto com a decisão editorial.
    const monitoredGuides = [
      ['/artigos/fortnite-infinite-como-funciona-sequencia/', '/en/guides/fortnite-infinite-how-runs-work/', '/es/guias/fortnite-infinite-como-funcionan-rachas/'],
      ['/artigos/genshin-anastasya-ou-danica/', '/en/guides/genshin-anastasya-vs-danica/', '/es/guias/genshin-anastasya-o-danica/'],
      ['/artigos/zenless-zone-zero-unbelievable-heart/', '/en/guides/zenless-zone-zero-unbelievable-heart-guide/', '/es/guias/zenless-zone-zero-guia-unbelievable-heart/'],
    ];
    const monitoredAlternates = new Map();
    for (const group of monitoredGuides) {
      const urls = group.map(path => portal + path);
      const alternates = Object.fromEntries(['pt-BR', 'en', 'es', 'x-default']
        .map((language, index) => [language, urls[index % urls.length]]));
      for (const url of urls) {
        assert(sitemap.includes('<loc>' + url + '</loc>'), url + ' saiu do sitemap.');
        monitoredAlternates.set(url, alternates);
      }
    }
    const articles=(await readdir('out/artigos',{withFileTypes:true})).filter(x=>x.isDirectory());
    assert(articles.length>=11);
    for(const a of articles){
      const url=portal+'/artigos/'+a.name+'/';
      const html=await (await request(url)).text();assert(html.includes('rel="canonical" href="'+url+'"'),url);
      // Matérias curtas ou encerradas ficam no ar com noindex e fora do sitemap (src/lib/editorial-quality.ts).
      const noindex=/<meta name="robots" content="noindex/.test(html);
      assert.equal(sitemap.includes('<loc>'+url+'</loc>'),!noindex,url);
    }
    for(const f of ['ads.txt','google35321f89903e0b6b.html'])assert.deepEqual(Buffer.from(await (await request(portal+'/'+f)).arrayBuffer()),await readFile('public/'+f));
    const assetErrors = [];
    page.on('console', message => {
      if (message.type() !== 'error') return;
      const { url } = message.location();
      assetErrors.push(url + ' ' + message.text());
    });
    page.on('response', response => {
      const url = new URL(response.url());
      const asset = ['script', 'stylesheet', 'image', 'font'].includes(response.request().resourceType());
      if (url.origin !== portal || (!asset && !url.pathname.startsWith('/_next/'))) return;
      if (response.status() >= 400 || url.pathname.includes('/_next//_next/')) {
        assetErrors.push(response.status() + ' ' + url.pathname + ' (página: ' + page.url() + ')');
      }
    });
    const exported = await readdir('out', { recursive: true, withFileTypes: true });
    const routes = exported.filter(file => file.isFile() && file.name === 'index.html')
      .map(file => relative('out', file.parentPath).split(sep).filter(Boolean))
      .filter(parts => !['404', '_not-found'].includes(parts[0]))
      .map(parts => portal + '/' + (parts.length ? parts.join('/') + '/' : ''));
    // Falhas de transporte entre o runner e o Cloudflare (HTTP/2 reiniciado, conexão fechada) não são erros do site:
    // a página é carregada de novo uma vez. Qualquer outro erro, ou o mesmo erro na segunda vez, reprova o deploy.
    const transport = /net::ERR_(HTTP2_PROTOCOL_ERROR|CONNECTION_CLOSED|CONNECTION_RESET|EMPTY_RESPONSE|TIMED_OUT)\b/;
    for (const url of routes) for (let attempt = 1, stale = 0; ; attempt++) {
      let response;
      try { response = await page.goto(url); }
      catch (error) {
        // Carga que passa de 30 s também é falha de rede quando acontece uma vez só.
        if (attempt > 1 || error?.name !== 'TimeoutError') throw error;
        console.warn('Tempo esgotado ao abrir ' + url + ', carregando de novo.');
        assetErrors.length = 0;
        continue;
      }
      assert.equal(response.status(), 200, url);
      const local = await readFile('out' + new URL(url).pathname + 'index.html');
      const served = await response.body();
      if (!matchesPortalHtml(local, served)) {
        // Logo após publicar, o navegador ainda pode receber o HTML do deploy anterior por até cerca de um minuto
        // (23/12 e 28/12, com o fetch já vendo o novo e o diagnóstico mostrando o buildId anterior).
        // Espera até 60 s por página antes de reprovar.
        if (stale < 10) {
          stale++; attempt--;
          console.warn(url + ' ainda serve outro HTML, esperando a publicação chegar (' + stale + '/10).');
          assetErrors.length = 0;
          await page.waitForTimeout(6000);
          continue;
        }
        assert.fail(htmlMismatch(url, local, served, response.headers()));
      }
      if (sitemap.includes('<loc>' + url + '</loc>')) {
        assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), url);

        if (monitoredAlternates.has(url)) {
          const links = await page.locator('head link[rel="alternate"][hreflang]').evaluateAll(tags =>
            tags.map(tag => [tag.getAttribute('hreflang'), tag.href]));
          const expected = monitoredAlternates.get(url);
          assert.equal(links.length, Object.keys(expected).length, url + ' tem hreflang ausente ou duplicado.');
          assert.deepEqual(Object.fromEntries(links), expected, url + ' tem hreflang divergente.');
        }
        const robots = await page.locator('meta[name="robots" i], meta[name="googlebot" i]')
          .evaluateAll(tags => tags.map(tag => tag.getAttribute('content') ?? ''));
        robots.push(response.headers()['x-robots-tag'] ?? '');
        assert(!robots.some(value => /\b(?:noindex|none)\b/i.test(value)),
          url + ' está no sitemap mas tem uma diretiva que impede a indexação.');
      }
      // goto waits for the document load. Verify rendered content and assets, independent of background prefetches.
      await page.locator('main').waitFor({ state:'visible' });
      const brokenImages = await page.locator('main img').evaluateAll(images =>
        images.filter(image => image.complete && image.currentSrc && !image.naturalWidth).map(image => image.currentSrc));
      if (attempt === 1 && assetErrors.length && assetErrors.every(error => transport.test(error))) {
        console.warn('Falha de rede em ' + url + ', carregando de novo:\n  ' + assetErrors.join('\n  '));
        assetErrors.length = 0;
        await page.waitForTimeout(2000);
        continue;
      }
      assert.deepEqual(brokenImages, [], 'Imagens quebradas em ' + url);
      assert.deepEqual(assetErrors, [], 'Erros no console ou nos assets em ' + url);
      break;
    }
    await page.goto(portal);
    await page.getByRole('button',{name:'Preferências de cookies'}).click();
    await page.getByRole('button',{name:'Salvar preferências'}).click();
    await page.evaluate(() => { document.body.dataset.navigationCheck = 'gachaverse-navigation-check'; });
    await page.getByRole('navigation',{name:'Navegação principal'}).getByText('Ferramentas').click();
    await page.waitForURL(portal + '/ferramentas/');
    await page.getByRole('main').getByRole('link',{name:/Calculadora de pity/}).click();
    await page.waitForURL(portal + '/ferramentas/calculadora-pity/');
    assert.equal(await page.locator('body').getAttribute('data-navigation-check'), 'gachaverse-navigation-check');
    const starRailPlanner = page.locator('#planejamento');
    await starRailPlanner.locator('#pity').fill('70');await starRailPlanner.locator('.guarantee input').check();
    await starRailPlanner.locator('.pity-wallet input').first().fill('2879');await starRailPlanner.locator('.pity-wallet input').last().fill('2');
    await page.getByRole('status').filter({hasText:'1 Jade Estelar'}).waitFor();
    for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:900});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}
    assert.equal(await page.locator('meta[name="google-adsense-account"]').getAttribute('content'),'ca-pub-6914991641652412');
    assert.equal(await page.locator('iframe[src*="medicao"],script[src*="googlesyndication"]').count(),0);
    await page.goto(portal+guide);await page.getByRole('link',{name:'Abrir Warp Tracker Beta'}).click();
    assert.equal(new URL(page.url()).origin,tracker);await page.getByRole('heading',{name:/Warp Tracker Beta/}).waitFor();
    assert.deepEqual(assetErrors, []);
    console.log(routes.length+' páginas, '+articles.length+' artigos, assets, sitemap, consentimento e navegação interna OK.');
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
