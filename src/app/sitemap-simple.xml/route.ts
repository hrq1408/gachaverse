import sitemap from '../sitemap';

export const dynamic = 'force-static';

const entities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
};

export function GET() {
  const entries = sitemap().map(({ url }) =>
    '  <url><loc>' + url.replace(/[&<>"']/g, character => entities[character]) + '</loc></url>',
  );

  return new Response([
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n'), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
