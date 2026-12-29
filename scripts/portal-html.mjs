const cloudflareBeaconAtEnd = /<script type="module" src="https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js(?:\/v[0-9a-f]+)?" integrity="sha512-[A-Za-z0-9+/]{86}==" data-cf-beacon='([^'<>\r\n]+)' crossorigin="anonymous"><\/script>\n(?=<\/body><\/html>$)/;

export function matchesPortalHtml(expected, response) {
  if (response.equals(expected)) return true;

  const html = response.toString('utf8');
  const beacon = cloudflareBeaconAtEnd.exec(html);
  if (!beacon || !Buffer.from(html).equals(response)) return false;

  try {
    const metadata = JSON.parse(beacon[1]);
    const { version, token, r, spa } = metadata;
    if (Object.keys(metadata).length !== 4 || typeof version !== 'string' ||
        typeof token !== 'string' || !/^[0-9a-f]{32}$/i.test(token) ||
        typeof r !== 'number' || spa !== 2) return false;
  } catch {
    return false;
  }

  const withoutBeacon = html.slice(0, beacon.index) + html.slice(beacon.index + beacon[0].length);
  return Buffer.from(withoutBeacon).equals(expected);
}

export function portalBuildId(body) {
  return /\\"b\\":\\"([A-Za-z0-9_-]{1,80})\\"/.exec(body.toString('utf8'))?.[1] ?? null;
}

export function hasDifferentPortalBuild(expected, served) {
  const expectedId = portalBuildId(expected);
  const servedId = portalBuildId(served);
  return Boolean(expectedId && servedId && expectedId !== servedId);
}
