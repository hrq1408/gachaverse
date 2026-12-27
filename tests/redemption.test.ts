import { planCodePublication } from '../scripts/redemption-publish';
import { compareEvidence, extractDescription, extractFeed, officialChannels, scanFeeds } from '../scripts/redemption-sources';
import assert from 'node:assert/strict';
import test from 'node:test';
import { redemptionCodes, validateCodes } from '../src/content/redemption';
import { codeStatus, redemptionExpired } from '../src/lib/redemption-status';
import { games } from '../src/content/catalog';

const now = Date.parse('2026-11-26T12:00:00Z');
const entry = redemptionCodes.find(code => code.code === 'STARRAILGIFT')!;
test('cobre os jogos com códigos verificados e rejeita registros inseguros ou duplicados', () => {
  for (const game of games) assert.ok(redemptionCodes.some(code => code.game === game.slug));
  assert.throws(() => validateCodes([entry, { ...entry, code: entry.code.toLowerCase() }], now), /duplicado/);
  assert.throws(() => validateCodes([{ ...entry, verifiedOn: '2027-01-01' }], now), /futura/);
  assert.throws(() => validateCodes([{ ...entry, expiresAt: '2026-11-29T00:00:00' }], now));
  assert.throws(() => validateCodes([{ ...entry, sources: [{ ...entry.sources[0], url: 'http://example.org' }] }], now));
});
test('diferencia prazo desconhecido, prazo vigente, vencimento e revisão', () => {
  const timeLimited = redemptionCodes.find(code => code.code === 'ArchonsAnswers');
  assert.ok(timeLimited?.expiresAt);
  assert.equal(codeStatus(entry, now), 'sem-prazo');
  assert.equal(codeStatus(entry, Date.parse('2026-12-03T00:00:00Z')), 'revisao');
  assert.equal(codeStatus(timeLimited, now), 'no-prazo');
  const longDeadline = { ...timeLimited, expiresAt: '2026-12-13T16:00:00Z' };
  assert.equal(codeStatus(longDeadline, Date.parse('2026-12-11T20:00:00Z')), 'no-prazo');
  assert.equal(codeStatus({ ...longDeadline, needsReview: true }, now), 'revisao');
  assert.equal(codeStatus(timeLimited, Date.parse(timeLimited.expiresAt)), 'expirado');
});

test('a auditoria compara achados da fonte oficial sem editar o catálogo', () => {
  const game = 'genshin-impact';
  const channel = officialChannels[game];
  const video = '<entry><yt:videoId>Example1234</yt:videoId><yt:channelId>' + channel + '</yt:channelId>';
  const feed = (description: string) => '<feed>' + video + '<media:description>' + description + '</media:description></entry></feed>';
  assert.deepEqual(extractFeed(feed('Redemption code: EXAMPLE2026').replace(channel, 'outro'), game), []);
  const records = extractFeed(feed('Redemption Code: ArchonsAnswers&#10;Rewards: 42 Primogems&#10;Valid until 2026-12-01T00:00:00+08:00'), game);
  const proposals = compareEvidence(records, redemptionCodes, now);
  assert.equal(proposals.length, 1);
  assert.equal(proposals[0].notes.length, 2);
  assert.equal(compareEvidence(extractFeed(feed('Redemption code: ArchonsAnswers&#10;Rewards: 40 Primogems'), game), redemptionCodes, now).length, 0);
  assert.equal(compareEvidence(extractFeed(feed('Redemption code: EXAMPLE2026'), game), redemptionCodes, now)[0].notes[0], 'Novo candidato');
});

test('usa a API oficial como fallback após recusa dos feeds', async context => {
  const previous = process.env.YOUTUBE_DATA_API_KEY;
  process.env.YOUTUBE_DATA_API_KEY = 'fixture';
  context.after(() => {
    if (previous === undefined) delete process.env.YOUTUBE_DATA_API_KEY;
    else process.env.YOUTUBE_DATA_API_KEY = previous;
  });
  const calls: URL[] = [];
  context.mock.method(globalThis, 'fetch', async (input: URL | string) => {
    const url = new URL(input);
    calls.push(url);
    if (url.hostname === 'www.youtube.com') return new Response(null, { status: 403 });
    if (url.pathname.endsWith('/channels')) return Response.json({
      items: Object.values(officialChannels).map(id => ({ id, contentDetails: { relatedPlaylists: { uploads: id } } })),
    });
    if (url.pathname.endsWith('/playlistItems')) return Response.json({
      items: [{ contentDetails: { videoId: 'Example1234' } }],
    });
    return Response.json({ items: [{
      id: 'Example1234', snippet: { channelId: officialChannels['genshin-impact'], description: 'Redemption code: EXAMPLE2026' },
    }] });
  });
  const result = await scanFeeds();
  assert.deepEqual(result.failures, []);
  assert.equal(result.evidence.length, 1);
  assert.equal(result.evidence[0].game, 'genshin-impact');
  assert.equal(calls.filter(url => url.hostname === 'www.googleapis.com').length, 2 * Object.keys(officialChannels).length + 1);
  calls.length = 0;
  await assert.rejects(() => scanFeeds(true), /não retornou vídeos oficiais/);
  assert.equal(calls.every(url => url.hostname === 'www.googleapis.com'), true);
});

test('homologação manual exige chave e dados de todos os canais sem consultar Atom', async context => {
  const previous = process.env.YOUTUBE_DATA_API_KEY;
  context.after(() => {
    if (previous === undefined) delete process.env.YOUTUBE_DATA_API_KEY;
    else process.env.YOUTUBE_DATA_API_KEY = previous;
  });
  delete process.env.YOUTUBE_DATA_API_KEY;
  await assert.rejects(() => scanFeeds(true), /YOUTUBE_DATA_API_KEY/);
  process.env.YOUTUBE_DATA_API_KEY = 'fixture';
  const channels = Object.values(officialChannels);
  const ids = channels.map((_, index) => 'Example123' + index);
  context.mock.method(globalThis, 'fetch', async (input: URL | string) => {
    const url = new URL(input);
    assert.equal(url.hostname, 'www.googleapis.com');
    if (url.pathname.endsWith('/channels')) {
      return Response.json({ items: channels.map(id => ({ id, contentDetails: { relatedPlaylists: { uploads: id } } })) });
    }
    if (url.pathname.endsWith('/playlistItems')) {
      return Response.json({ items: [{ contentDetails: { videoId: ids[channels.findIndex(id => id === url.searchParams.get('playlistId'))] } }] });
    }
    const id = url.searchParams.get('id')!;
    return Response.json({ items: [{ id, snippet: { channelId: channels[ids.indexOf(id)], description: '' } }] });
  });
  const result = await scanFeeds(true);
  assert.equal(result.announcements.length, channels.length);
  assert.deepEqual(result.failures, []);
});

test('extração multilíngue associa códigos, recompensas e fusos explícitos', () => {
  const game = 'genshin-impact';
  const description = [
    'Códigos de resgate:',
    '- PRIMEIRA123 — 60 Gemas Essenciais',
    '- SEGUNDA456 | 20 Protogemas',
    'Válidos até 2026/12/13 00:00 (UTC+8)',
  ].join('\n');
  const result = extractDescription(description, game, 'Example1234');
  assert.deepEqual(result.map(({code,reward,expiresAt,complete}) => [code,reward,expiresAt,complete]), [
    ['PRIMEIRA123',60,'2026-12-12T16:00:00.000Z',true],
    ['SEGUNDA456',20,'2026-12-12T16:00:00.000Z',true],
  ]);
  const incomplete = extractDescription('Código de canje: EJEMPLO123\nRecompensa: 60 Protogemas\nVálido hasta 2026-12-13 00:00', game, 'Example1234')[0];
  assert.equal(incomplete.expiresAt, undefined);
  assert.equal(incomplete.complete, false);
});

test('publicação só acrescenta códigos novos, completos e concordantes', () => {
  const now = Date.parse('2026-12-11T13:00:00Z');
  const game = 'genshin-impact';
  const [candidate] = extractDescription('Redemption code: NOVO123\nReward: 60 Primogems\nValid until 2026-12-13T16:00:00Z', game, 'Example1234', '2026-12-11T12:00:00Z');
  const historical = redemptionCodes.filter(row => row.verifiedOn <= '2026-12-11');
  const output = planCodePublication(historical, [candidate,candidate], [], now);
  assert.equal(output.length, historical.length + 1);
  assert.deepEqual(output.at(-1)?.rewards, ['60 Gemas Essenciais']);
  assert.deepEqual(planCodePublication(output, [candidate], [], now), output);
  for (const [observations, failed, time] of [
    [[candidate, {...candidate,reward:50}], [], now],
    [[candidate, {...candidate,expiresAt:undefined}], [], now],
    [[candidate], [game], now],
    [[{...candidate,source:'https://example.org'}], [], now],
    [[candidate], [], Date.parse('2026-12-13T16:00:00Z')],
    [[{...candidate,code:'GENSHINGIFT'}], [], now],
  ] satisfies [typeof candidate[], string[], number][]) {
    assert.deepEqual(planCodePublication(historical, observations, failed, time), historical);
  }
});

test('comunicados oficiais usam caminhos estritos, limite por jogo e falham sem eliminar achados', async context => {
  const { scanNotices, noticeTargets } = await import('../scripts/redemption-notices');
  const official = 'https://genshin.hoyoverse.com/en/news/detail/167656';
  const video = {game:'genshin-impact' as const,id:'Example1234',title:'',publishedAt:'',
    description: official + '\nhttps://genshin.hoyoverse.com.evil.invalid/en/news/detail/167656\nhttps://www.hoyolab.com/article/999999'};
  assert.equal(noticeTargets([video]).size, 3);
  context.mock.method(globalThis,'fetch',async (url: string) => url === official
    ? new Response('<main>Redemption Code: NEWS1234<script>Redemption Code: HIDDEN123</script></main>',{headers:{'content-type':'text/html'}})
    : new Response(null,{status:403}));
  const result = await scanNotices([video]);
  assert.deepEqual(result.evidence,[{game:'genshin-impact',code:'NEWS1234',source:official}]);
  assert.equal(result.failures.length,2);
});

test('lista de códigos sem uma recompensa por código gera apenas candidatos', () => {
  const data = extractDescription('🎁 Redemption Codes: CODE111, CODE222\nRewards: 100 Astrite\nExpires at 2026-12-13T16:00:00Z', 'wuthering-waves', 'Example1234');
  assert.deepEqual(data.map(row=>row.code),['CODE111','CODE222']);
  assert.ok(data.every(row=>row.complete===false));
});

test('a ação de resgate usa o instante atual, mesmo se a lista ainda não atualizou', () => {
  const expiresAt = '2026-12-13T13:00:00-03:00';
  const deadline = Date.parse(expiresAt);
  assert.equal(redemptionExpired({ expiresAt }, deadline - 1), false);
  assert.equal(redemptionExpired({ expiresAt }, deadline), true);
  assert.equal(redemptionExpired({}, deadline), false);
});
