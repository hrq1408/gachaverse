import { z } from 'zod';

const gaResponse = z.object({
  rows: z.array(z.object({
    dimensionValues: z.array(z.object({ value: z.string() })),
    metricValues: z.array(z.object({ value: z.string().regex(/^\d+$/).transform(Number) })),
  })).default([]),
  rowCount: z.number().int().nonnegative().default(0),
  metadata: z.object({
    timeZone: z.string().optional(),
    subjectToThresholding: z.boolean().optional(),
    dataLossFromOtherRow: z.boolean().optional(),
  }).optional(),
});

export async function collectAudience(
  propertyId: string | undefined, token: string | undefined,
  range: { startDate: string; endDate: string }, request = fetch,
) {
  if (!propertyId && !token) return { status: 'not-configured' } as const;
  if (!propertyId || !/^\d+$/.test(propertyId) || !token?.trim()) {
    return { status: 'invalid-configuration' } as const;
  }

  const reports = [
    { name: 'acquisition', dimensions: ['date', 'hostName', 'sessionDefaultChannelGroup', 'sessionSourceMedium'], metric: 'sessions' },
    { name: 'markets', dimensions: ['date', 'hostName', 'country', 'deviceCategory'], metric: 'sessions' },
    { name: 'landingPages', dimensions: ['date', 'landingPage', 'sessionSourceMedium'], metric: 'sessions' },
    { name: 'activeUsers', dimensions: ['date', 'hostName'], metric: 'activeUsers' },
    { name: 'events', dimensions: ['date', 'hostName', 'eventName'], metric: 'eventCount' },
  ];
  const results = await Promise.all(reports.map(async ({ name, dimensions, metric }) => {
    const response = await request('https://analyticsdata.googleapis.com/v1beta/properties/' + propertyId + ':runReport', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(20_000),
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dateRanges: [range], limit: 5000,
        dimensions: dimensions.map(name => ({ name })), metrics: [{ name: metric }],
      }),
    }).catch(() => null);
    if (!response) return { name, status: 'network-error' } as const;
    if (!response.ok) return { name, status: 'http-error', httpStatus: response.status } as const;
    const result = gaResponse.safeParse(await response.json().catch(() => null));
    if (!result.success || result.data.rows.some(row => row.dimensionValues.length !== dimensions.length || row.metricValues.length !== 1)) {
      return { name, status: 'invalid-response' } as const;
    }
    const { rows, rowCount, metadata } = result.data;
    return {
      name, status: rows.length ? 'available' : 'empty', dimensions, metric, rowCount, metadata,
      truncated: rows.length < rowCount,
      rows: rows.map(row => ({ keys: row.dimensionValues.map(item => item.value), value: row.metricValues[0].value })),
    } as const;
  }));
  return { status: 'queried', range, reports: results } as const;
}
