import assert from 'node:assert/strict';
import test from 'node:test';
import { classify, collectTrends, gamingTrends, sourceKey } from '../scripts/editorial-engine/daily';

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
  assert.deepEqual(result.map(row=>row.status),[200,429,'indisponível']);
  assert.deepEqual(result.flatMap(row=>row.items),[]);
});

test('identificadores oficiais deduplicam compartilhamentos, idiomas e parâmetros', () => {
  assert.equal(sourceKey('https://www.youtube.com/live/6turusoT2lU'),sourceKey('https://www.youtube.com/watch?v=6turusoT2lU'));
  assert.equal(sourceKey('https://www.hoyolab.com/article/47676815?reply=1'),'hoyolab:47676815');
  assert.equal(sourceKey('https://genshin.hoyoverse.com/m/pt/news/detail/167646'),sourceKey('https://genshin.hoyoverse.com/en/news/detail/167646'));
  assert.deepEqual(['Redeem codes','Event Wishes','Free-to-play launch','Special Program','Dev notes'].map(classify),
    ['codigo','banner','lancamento-gratuito','evento','noticia']);
});
