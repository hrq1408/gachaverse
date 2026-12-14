import { redemptionCodes } from '../src/content/redemption';

async function main() {
  const now = Date.now();
  const days = 3 * 86_400_000;
  const recent = redemptionCodes.filter(entry => {
    const expiry = Date.parse(entry.expiresAt ?? '');
    return expiry <= now && expiry > now - days;
  });
  const stale: string[] = [];
  for (const game of new Set(recent.map(entry => entry.game))) {
    const response = await fetch('https://gachaversehub.com/jogos/' + game + '/codigos/', {
      redirect: 'error', signal: AbortSignal.timeout(10_000), cache: 'no-store',
    });
    if (!response.ok) throw new Error('Central indisponível: ' + game + ' HTTP ' + response.status);
    const html = await response.text();
    const statuses = new Map([...html.matchAll(/<code>([A-Za-z0-9]{4,40})<\/code><span class="redemption-state" data-status="([^"]+)"/g)]
      .map(([, code, status]) => [code, status]));
    for (const entry of recent.filter(row => row.game === game)) {
      if (statuses.has(entry.code) && statuses.get(entry.code) !== 'expirado') stale.push(game + '/' + entry.code);
    }
  }
  console.log(stale.join('\n'));
}
void main().catch(error => { console.error(error); process.exitCode = 1; });
