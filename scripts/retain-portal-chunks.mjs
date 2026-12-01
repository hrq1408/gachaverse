import assert from 'node:assert/strict';
import { access, copyFile, mkdir, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const [previous, snapshot] = process.argv.slice(2);
assert(previous && snapshot, 'Informe os diretórios de retenção de chunks.');
const chunks = 'out/_next/static/chunks';
const valid = /^[a-zA-Z0-9_~-]+\.(js|css)$/;
const list = async dir => (await readdir(dir, { withFileTypes: true }))
  .filter(file => file.isFile() && valid.test(file.name))
  .map(file => file.name);

const current = await list(chunks);
assert(current.some(file => file.endsWith('.js')), 'O build não contém chunks JavaScript.');
await mkdir(snapshot, { recursive: true });
await Promise.all(current.map(name => copyFile(join(chunks, name), join(snapshot, name))));

const exists = await access(previous).then(() => true, error => {
  if (error.code !== 'ENOENT') throw error;
  return false;
});
let retained = 0;
if (exists) {
  const names = new Set(current);
  for (const name of await list(previous)) {
    const source = join(previous, name);
    const target = join(chunks, name);
    if (names.has(name)) {
      assert((await readFile(source)).equals(await readFile(target)), 'O chunk mudou sem mudar de nome: ' + name);
    } else {
      await copyFile(source, target);
      retained++;
    }
  }
}
console.log(current.length + ' chunks do build e ' + retained + ' chunks do deploy anterior.');
