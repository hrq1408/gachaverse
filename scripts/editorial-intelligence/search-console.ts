import { z } from 'zod';

export const property = 'https://gachaversehub.com/';
const endpoint = 'https://www.googleapis.com/webmasters/v3/sites';
export const domainProperty = 'sc-domain:gachaversehub.com';
const siteEntry = z.object({ siteUrl: z.string(), permissionLevel: z.string() });

export async function discoverSearchConsoleProperty(token: string, request = fetch) {
  const read = searchConsoleReader(token, request, null);
  const { siteEntry: sites } = z.object({ siteEntry: z.array(siteEntry).default([]) }).parse(await read(''));
  const candidates = sites.filter(site => site.siteUrl === property || site.siteUrl === domainProperty);
  const selected = [property, domainProperty].find(siteUrl => candidates.some(site =>
    site.siteUrl === siteUrl && ['siteOwner', 'siteFullUser', 'siteRestrictedUser'].includes(site.permissionLevel)));
  const legacy = sites.find(site => site.siteUrl === 'https://gachaverse.pages.dev/');
  return { selected: selected ?? null, candidates, legacyPermission: legacy?.permissionLevel ?? null };
}
const day = 86_400_000;
const metrics = z.object({
  keys: z.array(z.string()).default([]),
  clicks: z.number().nonnegative(),
  impressions: z.number().nonnegative(),
  ctr: z.number().min(0).max(1),
  position: z.number().nonnegative(),
});
const count = z.union([z.string().regex(/^\d+$/), z.number().int().nonnegative().transform(String)]);
const sitemap = z.object({
  path: z.string(),
  lastSubmitted: z.string().optional(),
  lastDownloaded: z.string().optional(),
  isPending: z.boolean().optional(),
  isSitemapsIndex: z.boolean().optional(),
  type: z.string().optional(),
  errors: count.optional(),
  warnings: count.optional(),
  contents: z.array(z.object({ type: z.string(), submitted: count.optional() })).optional(),
});
export type Metrics = z.infer<typeof metrics>;

function difference(current?: Metrics, previous?: Metrics) {
  if (!current || !previous) return null;
  return {
    clicks: current.clicks - previous.clicks, impressions: current.impressions - previous.impressions,
    ctrPercentagePoints: (current.ctr - previous.ctr) * 100, position: current.position - previous.position,
  };
}

function compareRows(current: Metrics[], previous: Metrics[]) {
  const indexed = new Map(previous.map(row => [JSON.stringify(row.keys), row]));
  return current.flatMap(row => {
    const change = difference(row, indexed.get(JSON.stringify(row.keys)));
    return change ? [{ keys: row.keys, ...change }] : [];
  });
}

export function comparisonWindows(now: Date) {
  const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Los_Angeles', dateStyle: 'short' }).format(now);
  const end = Date.parse(date + 'T00:00:00Z') - 3 * day;
  const iso = (offset: number) => new Date(end - offset * day).toISOString().slice(0, 10);
  return [7, 28, 90].map(days => ({
    days, current: { startDate: iso(days - 1), endDate: iso(0) },
    previous: { startDate: iso(2 * days - 1), endDate: iso(days) },
  }));
}

export class SearchConsoleHttpError extends Error {
  constructor(readonly status: number, readonly endpoint: string, readonly apiStatus: string | null) {
    super('Search Console retornou HTTP ' + status + ' em ' + endpoint + '.');
  }
}

function searchConsoleReader(token: string, request: typeof fetch, site: string | null = property) {
  if (!token.trim()) throw new Error('Configure um token temporário do Search Console.');
  async function read(path: string, body?: object) {
    const response = await request(endpoint + (site === null ? '' : '/' + encodeURIComponent(site)) + path, {
      method: body ? 'POST' : 'GET', redirect: 'error', signal: AbortSignal.timeout(20_000),
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    }).catch(() => { throw new Error('Falha de rede na API do Search Console.'); });
    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      const status = payload?.error?.status;
      const safeStatuses = ['PERMISSION_DENIED', 'UNAUTHENTICATED', 'INVALID_ARGUMENT', 'RESOURCE_EXHAUSTED', 'UNAVAILABLE'];
      throw new SearchConsoleHttpError(response.status, path || 'sites.list', safeStatuses.includes(status) ? status : null);
    }
    return await response.json().catch(() => { throw new Error('Resposta inválida do Search Console.'); });
  }
  return read;
}

type Filter = { dimension: 'page' | 'country'; operator: 'equals' | 'includingRegex' | 'excludingRegex'; expression: string };
const mainHost = '^https://gachaversehub\\.com/';
function hostFilters(site: string): Filter[] {
  return site === domainProperty ? [{ dimension: 'page', operator: 'includingRegex', expression: mainHost }] : [];
}
const dimensions = { total: [], queries: ['query'], pages: ['page'], queryPages: ['query', 'page'] } as const;

function analyticsPeriod(read: ReturnType<typeof searchConsoleReader>, filters: Filter[], site: string) {
  return async function period(range: { startDate: string; endDate: string }) {
    const breakdowns = {} as Record<keyof typeof dimensions, { rows: Metrics[]; reachedRowLimit: boolean }>;
    for (const key of Object.keys(dimensions) as (keyof typeof dimensions)[]) {
      const rowLimit = key === 'total' ? 1 : 5_000;
      const raw = await read('/searchAnalytics/query', {
        ...range, type: 'web', dataState: 'final', dimensions: dimensions[key], rowLimit,
        dimensionFilterGroups: [{ filters: [...hostFilters(site), ...filters] }],
      });
      const result = z.object({ rows: z.array(metrics).default([]) }).safeParse(raw);
      if (!result.success || result.data.rows.some(row => row.keys.length !== dimensions[key].length)) {
        throw new Error('Métricas do Search Console em formato inesperado.');
      }
      breakdowns[key] = { rows: result.data.rows, reachedRowLimit: key !== 'total' && result.data.rows.length === rowLimit };
    }
    return { ...range, ...breakdowns };
  };
}

export async function collectSearchConsole(token: string, now: Date, request = fetch, site = property) {
  const read = searchConsoleReader(token, request, site);
  const period = analyticsPeriod(read, [{ dimension: 'country', operator: 'equals', expression: 'bra' }], site);
  const windows = [];
  for (const window of comparisonWindows(now)) {
    const current = await period(window.current);
    const previous = await period(window.previous);
    windows.push({ days: window.days, current, previous, comparison: difference(current.total.rows[0], previous.total.rows[0]),
      queryChanges: compareRows(current.queries.rows, previous.queries.rows),
      pageChanges: compareRows(current.pages.rows, previous.pages.rows),
    });
  }
  const sitemaps = z.object({ sitemap: z.array(sitemap).default([]) }).safeParse(await read('/sitemaps'));
  if (!sitemaps.success) throw new Error('Status de sitemaps em formato inesperado.');
  return { property: site, country: 'BRA', windows, sitemaps: sitemaps.data.sitemap };
}

export type SearchConsoleReport = Awaited<ReturnType<typeof collectSearchConsole>>;

export function parseInternationalMarkets(input = 'en:usa,es:mex') {
  const settings = new Set(['en:all', 'es:all', ...input.split(',').map(pair => pair.trim().toLowerCase()).filter(Boolean)]);
  if (settings.size > 8) throw new Error('Limite de oito recortes internacionais por coleta.');
  return [...settings].map(pair => {
    const [locale, country] = pair.split(':');
    if (!/^(?:en|es|pt-br):(?:[a-z]{3}|all)$/.test(pair)) throw new Error('Use combinações idioma:país ISO alfa-3.');
    return { locale, country: country === 'all' ? null : country.toUpperCase() };
  });
}

export async function collectInternationalSearchConsole(token: string, now: Date,
  markets = parseInternationalMarkets(), request = fetch, site = property) {
  const read = searchConsoleReader(token, request);
  const window = comparisonWindows(now).find(item => item.days === 28)!;
  const reports = [];
  for (const market of markets) {
    const filter: Filter = { dimension: 'page', operator: market.locale === 'pt-br' ? 'excludingRegex' : 'includingRegex',
      expression: mainHost + (market.locale === 'pt-br' ? '(en|es)' : market.locale) + '/' };
    const period = analyticsPeriod(read, [filter, ...(market.country ? [
      { dimension: 'country' as const, operator: 'equals' as const, expression: market.country.toLowerCase() },
    ] : [])], site);
    try {
      const current = await period(window.current);
      const previous = await period(window.previous);
      reports.push({ ...market, status: 'available' as const, days: window.days, current, previous,
        comparison: difference(current.total.rows[0], previous.total.rows[0]),
        queryChanges: compareRows(current.queries.rows, previous.queries.rows), pageChanges: compareRows(current.pages.rows, previous.pages.rows),
      });
    } catch {
      reports.push({ ...market, status: 'unavailable' as const });
      break;
    }
  }
  return reports;
}

export async function collectDailySearch(token: string, range: { startDate: string; endDate: string }, request = fetch, site = property) {
  const read = searchConsoleReader(token, request);
  const start = Date.parse(range.startDate + 'T00:00:00Z');
  const end = Date.parse(range.endDate + 'T00:00:00Z');
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start || end - start > 6 * day) {
    throw new Error('A série diária do Search Console aceita até sete dias.');
  }
  const rows: Metrics[] = [];
  for (let time = start; time <= end; time += day) {
    const date = new Date(time).toISOString().slice(0, 10);
    const raw = await read('/searchAnalytics/query', {
      startDate: date, endDate: date, type: 'web', dataState: 'final', dimensions: [], rowLimit: 1,
      dimensionFilterGroups: [{ filters: [...hostFilters(site), { dimension: 'country', operator: 'equals', expression: 'bra' }] }],
    });
    const { rows: [row] } = z.object({ rows: z.array(metrics).max(1).default([]) }).parse(raw);
    if (row?.impressions) rows.push({ ...row, keys: [date] });
  }
  return rows;
}
