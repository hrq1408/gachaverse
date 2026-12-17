import assert from 'node:assert/strict';
import test from 'node:test';
import { classify, collectTrends, gamingTrends, sourceKey } from '../scripts/editorial-engine/daily';
import { publicYoutubeSnapshot, readYoutubeSnapshot } from '../scripts/editorial-intelligence/youtube-snapshot';
import { officialChannels, type OfficialVideo } from '../scripts/redemption-sources';

test('RSS do Google Trends seleciona jogos por termo completo sem buscar as notícias vinculadas', () => {
  const entries=gamingTrends(`<rss version="2.0"><channel>
    <item><title><![CDATA[Petit Planet]]></title><ht:news_item><ht:news_item_title>Outro tema</ht:news_item_title></ht:news_item></item>
    <item><title>Petit Planet</title></item><item><title>ZZZ codes</title></item>
    <item><title>fizzz campeonato</title></item><item><title>Genshin Impact &amp; Wuthering Waves</title></item>
  </channel></rss>`);
  assert.equal(entries.length,3);
  assert.deepEqual(entries[2].games,['genshin-impact','wuthering-waves']);
  assert.throws(()=>gamingTrends('<html>Challenge</html>'));
});

test('a coleta distingue falha de rede, HTTP 429 e RSS válido sem tendências do catálogo', async () => {
  const get: typeof fetch=async input=>{
    const country=new URL(String(input)).searchParams.get('geo');
    if(country==='BR') return new Response('<rss><channel></channel></rss>');
    if(country==='US') return new Response(null,{status:429});
    throw new Error('network error');
  };
  const result=await collectTrends(get);
  assert.deepEqual(result.map(row=>row.status),[200,429,'indisponível','indisponível','indisponível']);
  assert.deepEqual(result.flatMap(row=>row.items),[]);
});

test('identificadores oficiais deduplicam compartilhamentos, idiomas e parâmetros', () => {
  assert.equal(sourceKey('https://www.youtube.com/live/6turusoT2lU'),sourceKey('https://www.youtube.com/watch?v=6turusoT2lU'));
  const cinderella = 'https://silverpalace.elementagames.com/en-us/newsDetail?id=256';
  assert.equal(sourceKey(cinderella), sourceKey('https://silverpalace.elementagames.com/es-es/newsDetail?id=256'));
  assert.notEqual(sourceKey(cinderella), sourceKey('https://silverpalace.elementagames.com/en-us/newsDetail?id=292'));
  assert.equal(sourceKey('https://www.hoyolab.com/article/47676815?reply=1'),'hoyolab:47676815');
  assert.equal(sourceKey('https://genshin.hoyoverse.com/m/pt/news/detail/167646'),sourceKey('https://genshin.hoyoverse.com/en/news/detail/167646'));
  assert.deepEqual(['Redeem codes','Event Wishes','Free-to-play launch','Special Program','Dev notes'].map(classify),
    ['codigo','banner','lancamento-gratuito','evento','noticia']);
});

test('o relatório compartilhado distribui 60 vídeos entre os canais oficiais sem falhar por excesso', () => {
  const now=new Date('2026-12-07T12:00:00Z');
  const games=Object.keys(officialChannels).filter(game=>game!=="silver-palace") as OfficialVideo['game'][];
  const videos=games.flatMap(game=>Array.from({length:15},(_,index)=>({
    game,id:String(index).padStart(11,'0'),title:'Novo evento',description:'Descrição privada do coletor',
    publishedAt:now.toISOString(),
  })));
  const snapshot=publicYoutubeSnapshot(videos,[],now);
  assert.equal(readYoutubeSnapshot(snapshot,now)?.announcements.length,60);
  assert.ok(games.every(game => snapshot.videos.some(video => video.game === game)));
  assert.equal(readYoutubeSnapshot(publicYoutubeSnapshot([],games,now),now)?.failures.length,games.length);
  assert(snapshot.videos.every(video=>!('description' in video)));
});

test('snapshot de Petit Planet compartilha apenas candidatos de códigos vinculados a vídeos oficiais', () => {
  const now = new Date('2026-12-08T12:00:00Z');
  const make = (game: OfficialVideo['game'], id: string): OfficialVideo => ({
    game, id, title: 'Anúncio', description: 'Redemption Code: SAMPLE123', publishedAt: now.toISOString(),
  });
  const snapshot = publicYoutubeSnapshot([make('petit-planet', 'official123'), make('genshin-impact', 'genshin1234')], [], now);
  assert.deepEqual(readYoutubeSnapshot(snapshot, now)?.petitPlanetCodes, [{ code: 'SAMPLE123', videoId: 'official123' }]);
  snapshot.petitPlanetCodes?.push({ code: 'UNLINKED99', videoId: 'unlinked123' });
  assert.equal(readYoutubeSnapshot(snapshot, now)?.petitPlanetCodes.length, 1);
});
