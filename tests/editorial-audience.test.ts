import assert from 'node:assert/strict';
import test from 'node:test';
import { collectAudience } from '../scripts/editorial-intelligence/audience';
import { collectDailySearch, discoverSearchConsoleProperty, domainProperty } from '../scripts/editorial-intelligence/search-console';

const range = { startDate: '2026-12-14', endDate: '2026-12-20' };

test('coleta GA4 opcional, com estados distintos e sem inventar sessões', async () => {
  assert.deepEqual(await collectAudience(undefined, undefined, range), { status: 'not-configured' });
  const requests: string[][] = [];
  const result = await collectAudience('123', 'test', range, async (url, options) => {
    assert.equal(String(url), 'https://analyticsdata.googleapis.com/v1beta/properties/123:runReport');
    const body = JSON.parse(String(options?.body));
    assert.deepEqual(body.dateRanges, [range]);
    const dimensions = body.dimensions.map(({ name }: { name: string }) => name);
    requests.push(dimensions);
    if (dimensions.includes('country')) return new Response(null, { status: 403 });
    if (dimensions.includes('landingPage')) {
      assert.deepEqual(body.metrics, [{ name: 'sessions' }]);
      return Response.json({});
    }
    if (body.metrics[0].name === 'activeUsers') {
      assert.deepEqual(dimensions, ['date', 'hostName']);
      return Response.json({});
    }
    if (dimensions.includes('eventName')) return Response.json({});
    return Response.json({ rowCount: 2, rows: [{
      dimensionValues: ['20261214', 'gachaverse.pages.dev', 'Organic Search', 'google / organic'].map(value => ({ value })),
      metricValues: [{ value: '4' }],
    }], metadata: { timeZone: 'America/Sao_Paulo' } });
  });
  assert.equal(result.status, 'queried');
  if (result.status !== 'queried') return;
  assert.ok(requests.every(dimensions => dimensions.includes('hostName') || dimensions.includes('landingPage')));
  assert.deepEqual(result.reports.map(report => report.status), ['available', 'http-error', 'empty', 'empty', 'empty']);
  const acquisition = result.reports[0];
  assert.equal(acquisition.status, 'available');
  if (acquisition.status === 'available') {
    assert.equal(acquisition.truncated, true);
    assert.equal(acquisition.rows[0].value, 4);
  }
});

test('usa a propriedade atual e mantém dias sem linhas ausentes', async () => {
  const result = await collectDailySearch('test', range, async (url, options) => {
    assert.match(String(url), /https%3A%2F%2Fgachaversehub.com%2F\/searchAnalytics\/query$/);
    assert.deepEqual(JSON.parse(String(options?.body)), {
      ...range, type: 'web', dataState: 'final', dimensions: ['date'], rowLimit: 31,
    });
    return Response.json({});
  });
  assert.deepEqual(result, []);
});

test('sites.list escolhe o domínio autorizado e nunca promove o legado', async () => {
  const result = await discoverSearchConsoleProperty('test', async (url, options) => {
    assert.equal(String(url), 'https://www.googleapis.com/webmasters/v3/sites');
    assert.equal(options?.method, 'GET');
    return Response.json({ siteEntry: [
      { siteUrl: 'https://gachaverse.pages.dev/', permissionLevel: 'siteOwner' },
      { siteUrl: 'https://gachaversehub.com/', permissionLevel: 'siteUnverifiedUser' },
      { siteUrl: domainProperty, permissionLevel: 'siteRestrictedUser' },
    ] });
  });
  assert.equal(result.selected, domainProperty);
  assert.equal(result.legacyPermission, 'siteOwner');
});

