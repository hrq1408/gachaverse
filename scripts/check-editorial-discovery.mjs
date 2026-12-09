
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { chromium } from 'playwright-core';

const origin = 'https://gachaversehub.com';
const root = process.env.EDITORIAL_EXPORT_DIR || 'out';
const mime = {'.html':'text/html','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.txt':'text/plain'};
const locales = [
  { locale:'pt-BR', home:'/', news:'/noticias/', agenda:'/conteudo/eventos/', codes:'/jogos/petit-planet/codigos/', next:'Próxima', clear:'Limpar filtros', share:'Compartilhar matéria' },
  { locale:'en', home:'/en/', news:'/en/news/', agenda:'/en/events/', codes:'/en/codes/petit-planet/', next:'Next', clear:'Clear filters', share:'Share article' },
  { locale:'es', home:'/es/', news:'/es/noticias/', agenda:'/es/eventos/', codes:'/es/codigos/petit-planet/', next:'Siguiente', clear:'Borrar filtros', share:'Compartir artículo' },
];
const browser = await chromium.launch({channel:process.env.BETA_BROWSER_CHANNEL || 'chrome'});
async function serve(context) {
  await context.route('**/*',async route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    const pathname = decodeURIComponent(url.pathname);
    const file = join(root,pathname,pathname.endsWith('/')?'index.html':'');
    try { return await route.fulfill({body:await readFile(file),contentType:mime[extname(file)]}); }
    catch { return route.fulfill({status:404}); }
  });
}
try {
  const noJs = await browser.newContext({javaScriptEnabled:false});
  await serve(noJs);
  for (const row of locales) {
    const page=await noJs.newPage();
    await page.goto(origin+row.news);
    assert(await page.locator('[data-editorial-feed] article').count() > 8, 'Acervo completo no HTML ' + row.locale);
    await page.close();
  }
  await noJs.close();
  const shots = process.env.EDITORIAL_SCREENSHOTS;
  if (shots) await mkdir(shots,{recursive:true});
  for (const width of [390,1440]) for (const row of locales) {
    const context = await browser.newContext({ viewport:{width,height:950}, permissions:['clipboard-read','clipboard-write'] });
    try {
      const failures = [];
      await context.addInitScript(() => {
        localStorage.setItem('gachaverse:analytics:v1','declined');
        Object.defineProperty(navigator,'share',{value:undefined,configurable:true});
      });
      await serve(context);
      const page = await context.newPage();
      page.on('pageerror', error => failures.push(error.message));
      page.on('response', response => {
        if (response.status() >= 400 && /\.(js|css|webp)$/.test(new URL(response.url()).pathname)) failures.push(response.url());
      });
      await page.goto(origin+row.news);
      const feed = page.locator('[data-editorial-feed]');
      const query = page.locator('.editorial-discovery input[type=search]');
      await query.waitFor();
      assert.equal(await feed.locator('article').count(),8);
      const first = await feed.locator('h3 a').first().getAttribute('href');
      await page.getByRole('button',{name:row.next,exact:true}).click();
      assert.notEqual(await feed.locator('h3 a').first().getAttribute('href'),first);

      const filters = page.locator('.editorial-filter-row select');
      await filters.nth(0).selectOption('petit-planet');
      assert(await feed.locator('article').count() > 0);
      await page.getByRole('button',{name:row.clear}).click();
      await filters.nth(1).selectOption('steam');
      assert(await feed.locator('article').count() >= 2);
      await filters.nth(2).selectOption('eventos');
      assert.equal(await feed.locator('article').count(),1);
      await query.fill('marathon');
      assert.equal(await feed.locator('article').count(),1);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1));
      if(shots) await page.screenshot({path:join(shots,row.locale+'-filtros-'+width+'.png')});
      const articlePath = await feed.locator('h3 a').getAttribute('href');
      await feed.locator('h3 a').click();
      await page.waitForURL(origin + articlePath);
      assert.equal(await page.locator('meta[property="og:type"]').getAttribute('content'),'article');
      assert((await page.locator('meta[property="og:image"]').getAttribute('content')).startsWith(origin+'/'));
      await page.getByRole('button',{name:row.share}).click();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()),page.url());

      await page.goto(origin+row.home);
      const favorites=page.locator('.favorite-games');
      const planet=favorites.getByRole('button',{name:/Petit Planet/});
      await planet.click();
      assert.equal(await planet.getAttribute('aria-pressed'),'true');
      await page.reload();
      await page.waitForFunction(() => document.querySelector('.favorite-games [aria-pressed=true]') !== null);
      assert.equal(await planet.getAttribute('aria-pressed'),'true');
      assert.equal(await favorites.locator('.section-card').count(),3);

      await page.goto(origin+row.agenda);
      await page.locator('#unified-agenda').waitFor();
      assert(await page.locator('.editorial-agenda time').count() > 0);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1));
      if(shots) await page.screenshot({path:join(shots,row.locale+'-agenda-'+width+'.png')});

      await page.goto(origin+row.codes);
      const card=page.locator('.redemption-record').filter({has:page.getByText('PTPL1204',{exact:true})});
      await card.getByRole('checkbox').check();
      await page.locator('#redemption-status-filter').selectOption('resgatados');
      assert.equal(await page.locator('.redemption-record').count(),1);
      assert.equal(await card.locator('.redemption-used').count(),1);
      assert.deepEqual(failures,[]);
      console.log(row.locale+' '+width+' px: filtros, paginação, favoritos, agenda, Open Graph, cópia e resgate OK.');
    } finally { await context.close(); }
  }
  for (const preference of ['declined','accepted']) {
    const context = await browser.newContext({permissions:['clipboard-read','clipboard-write']});
    try {
      await context.addInitScript(value => {
        localStorage.setItem('gachaverse:analytics:v1',value);
        Object.defineProperty(navigator,'share',{value:undefined,configurable:true});
      },preference);
      await serve(context);
      const page = await context.newPage();
      const frame = 'iframe[src="/medicao.html"]';
      async function verify(path, action, names) {
        await page.goto(origin+path);
        if(preference==='accepted') await page.waitForFunction(selector=>document.querySelector(selector)?.contentWindow?.dataLayer?.length>4,frame);
        await action();
        if(preference==='accepted') {
          await page.waitForFunction(({selector,events})=>events.every(event=>document.querySelector(selector).contentWindow.dataLayer.some(args=>args[0]==='event'&&args[1]===event)),{selector:frame,events:names});
        } else {
          assert.equal(await page.locator(frame).count(),0);
        }
      }
      await verify('/noticias/',async()=>{
        await page.getByRole('button',{name:'Próxima',exact:true}).click();
        await page.locator('.editorial-filter-row select').first().selectOption('petit-planet');
      },['editorial_pagination','editorial_filter_change']);
      await verify('/',()=>page.locator('.favorite-games').getByRole('button',{name:/Petit Planet/}).click(),['favorite_game_toggle']);
      await verify('/artigos/marathon-symbiosis-acesso-aberto/',()=>page.getByRole('button',{name:'Compartilhar matéria'}).click(),['editorial_share']);
      console.log('GA4 local '+preference+': filtro, paginação, favorito e compartilhamento OK.');
    } finally { await context.close(); }
  }

} finally { await browser.close(); }
