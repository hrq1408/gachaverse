const legacyHostname = 'gachaverse.pages.dev';
const canonicalHostname = 'gachaversehub.com';
const migrationFiles = new Set(['/migrar-dados', '/migrar-dados/', '/migrar-dados.html', '/migrar-dados.js', '/google35321f89903e0b6b.html', '/ads.txt']);
const eligibilityPath = '/_publicidade/elegibilidade';

const worker = {
  fetch(request, env) {
    const url = new URL(request.url);
    if ((request.method === 'GET' || request.method === 'HEAD') &&
        (url.hostname === 'www.' + canonicalHostname ||
          (url.hostname === legacyHostname && env.PORTAL_REDIRECT_LEGACY === 'true' &&
            !migrationFiles.has(url.pathname)))) {
      return new Response(null, {
        status: 301,
        headers: { Location: 'https://' + canonicalHostname + url.pathname + url.search },
      });
    }
    if (url.pathname !== eligibilityPath) return env.ASSETS.fetch(request);
    const headers = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };
    if (request.method !== 'GET') {
      return new Response(null, { status: 405, headers: { ...headers, Allow: 'GET' } });
    }
    const eligible = url.hostname === canonicalHostname
      && request.cf?.country === 'BR' && request.headers.get('Sec-GPC') !== '1';
    return Response.json({ eligible }, { headers });
  },
};

export default worker;
