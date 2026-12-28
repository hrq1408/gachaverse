import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const args = process.argv.slice(2);
// Keep Webpack available for local Windows validation only. Pages releases
// use Turbopack consistently so clients don't mix incompatible RSC payloads.
if (!args.length) args.push(process.platform === 'win32' && !process.env.CI ? '--webpack' : '--turbopack');
const covers = spawnSync(process.execPath, ['--import', 'tsx', 'scripts/build-responsive-covers.ts'], { stdio: 'inherit' });
if (covers.status !== 0) process.exit(covers.status ?? 1);
const result = spawnSync(process.execPath, [require.resolve('next/dist/bin/next'), 'build', ...args], {
  stdio: 'inherit',
  env: { ...process.env, PORTAL_RESPONSIVE_COVERS: 'true' },
});
if (result.status !== 0) process.exit(result.status ?? 1);
const links = spawnSync(process.execPath, ['scripts/check-internal-links.mjs', 'out'], { stdio: 'inherit' });
process.exitCode = links.status ?? 1;
