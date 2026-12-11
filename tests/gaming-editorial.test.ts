import assert from 'node:assert/strict';
import test from 'node:test';
import { officialEditorialUrl, gamingCategories, gamingDesks, secureEditorialUrl } from '../src/lib/gaming-editorial';
import { freeGameSchema, gamingCalendar } from '../src/content/gaming-calendar';
import { articles, publicPaths } from '../src/content/editorial';
import { internationalSitemapPaths } from '../src/i18n/seo';
import { toolPath } from '../src/i18n/tools';
import { gamingTrends } from '../scripts/editorial-engine/daily';

test('só aceita origens públicas HTTPS sem credenciais, portas ou domínios semelhantes na fila oficial', () => {
  for (const host of ['store.steampowered.com','store.epicgames.com','www.nintendo.com','www.playstation.com','news.xbox.com','thegameawards.com','pathofexile2.com','forums.warframe.com']) {
    assert(officialEditorialUrl('https://'+host+'/news'));
  }
  for (const url of ['https://store.steampowered.com.evil.example/','https://store.steampowered.com@evil.example/','https://thegameawards.com:444/news/','https://forums.warframe.com.evil.example/','https://other.warframe.com/']) {
    assert(!officialEditorialUrl(url));
  }
  for (const url of ['http://thegameawards.com/','https://127.0.0.1/','https://host.local/','javascript:alert(1)']) {
    assert(!secureEditorialUrl(url));
  }
});

test('editorias gerais têm rotas trilíngues e publicam matérias sem jogo fictício',()=>{
  for (const category of gamingCategories) {
    const tool=gamingDesks[category].tool;
    assert(publicPaths().includes(toolPath(tool,'pt-BR')));
    for(const locale of ['en','es'] as const) assert(internationalSitemapPaths().some(row=>row.path===toolPath(tool,locale)));
    assert(articles.some(row=>row.categoria===category&&row.jogos.length===0));
  }
});

test('distingue acesso permanente, oferta para manter, demo e fim de semana no calendário',()=>{
  const launch=gamingCalendar.find(item=>item.title==='Minecraft · Deep Freeze')!;
  assert(freeGameSchema.safeParse({...launch,kind:'permanent'}).success);
  assert(freeGameSchema.safeParse({...launch,kind:'demo'}).success);
  assert(!freeGameSchema.safeParse({...launch,kind:'keep'}).success);
  assert(!freeGameSchema.safeParse({...launch,kind:'weekend'}).success);
  assert(!freeGameSchema.safeParse({...launch,kind:'permanent',endsAt:'2027-01-01T12:00:00Z'}).success);
  assert(freeGameSchema.safeParse({...launch,kind:'weekend',endsAt:'2027-01-01T12:00:00Z'}).success);
});

test('Trends inclui consulta gamer geral sem forçar um jogo gacha ou inventar volume',()=>{
  const feed='<rss><channel><item><title>The Game Awards 2026</title><ht:approx_traffic>1000+</ht:approx_traffic></item><item><title>Clima hoje</title></item></channel></rss>';
  assert.deepEqual(gamingTrends(feed),[{title:'The Game Awards 2026',games:[]}]);
});
