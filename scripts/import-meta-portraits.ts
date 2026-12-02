import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { parseArgs } from 'node:util';
import sharp from 'sharp';
import { z } from 'zod';
import { metaRoster } from '../src/features/build-lab/meta';
import { characterPortraits } from '../src/features/build-lab/portraits';
import { approvalSchema, loadCandidates, matchCandidates, refreshPortraitIndexes, type Approval } from './portrait-sources';

async function main() {
  const { values: options } = parseArgs({ options: {
    indexes: { type:'string' }, originals: { type:'string' }, approvals: { type:'string' },
    report: { type:'string' }, apply: { type:'boolean' }, refresh: { type:'boolean' },
  } });
  if (!options.indexes || !options.report || (options.apply && !options.originals)) {
    throw new Error('Uso: pnpm exec tsx scripts/import-meta-portraits.ts --indexes <pasta> --report <arquivo.tsv> [--apply --originals <pasta>]');
  }

  const registryPath = 'content/characters/portraits.json';
  if (options.refresh) await refreshPortraitIndexes(options.indexes);
  const candidates = await loadCandidates(options.indexes);
  const approvals = z.array(approvalSchema).parse(JSON.parse(await readFile(
    options.approvals ?? 'content/characters/portrait-permissions.json', 'utf8',
  )));
  const key = (row: {game: string; id: string}) => row.game + '/' + row.id;
  const byKey = new Map(metaRoster.map(row => [key(row), row]));
  const inventory = new Map(characterPortraits.map(row => [key(row), row]));
  const approved = new Map<string, Approval>();
  for (const entry of approvals) {
    const id = key(entry);
    if (approved.has(id) || byKey.get(id)?.availability !== 'released') {
      throw new Error('Autorização duplicada ou personagem sem lançamento confirmado: ' + id);
    }
    approved.set(id, entry);
  }

  const newImages = new Map<string, Buffer>();
  if (options.apply && options.originals) {
    for (const permission of approved.values()) {
      const id = key(permission);
      const existing = inventory.get(id);
      if (existing?.kind === 'editorial' && existing.source === permission.source) continue;
      const input = await readFile(join(options.originals, permission.sha256));
      if (createHash('sha256').update(input).digest('hex') !== permission.sha256) {
        throw new Error('Arquivo difere do original revisado: ' + id);
      }
      const image = sharp(input, { limitInputPixels: 30_000_000, failOn:'warning' });
      const metadata = await image.metadata();
      if (!['png','jpeg','webp'].includes(metadata.format ?? '') || (metadata.pages ?? 1) !== 1) {
        throw new Error('Formato de imagem não permitido: ' + id);
      }
      if (permission.crop) image.extract(permission.crop);
      image.resize(320, 320, { fit:'contain', background:'#121122' });
      let bytes: Buffer | undefined;
      for (const quality of [86, 80, 72, 64, 56]) {
        const encoded = await image.clone().webp({ quality, effort:5 }).toBuffer();
        if (encoded.length < 40_000) { bytes = encoded; break; }
      }
      if (!bytes) throw new Error('Não foi possível otimizar a imagem para menos de 40 KB: ' + id);
      // Reuse the current pathname when replacing a concept to avoid orphaned files.
      const path = existing?.path ?? '/images/characters/' + id + '.webp';
      if ([...inventory.values()].some(row => key(row) !== id && row.path === path)) {
        throw new Error('Destino já vinculado a outro personagem: ' + path);
      }
      newImages.set(join('public', path), bytes);
      inventory.set(id, {
        id:permission.id, game:permission.game, path, kind:'editorial',
        credit:permission.credit, source:permission.source,
      });
    }
  }

  const report = [['jogo','id do catálogo','personagem','disponibilidade','status',
    'ids externos','fontes dos índices','imagens indicadas pelos índices','imagem local',
    'origem revisada','crédito','condições','escopo','data da revisão']];
  for (const row of metaRoster) {
    const id = key(row);
    const matches = matchCandidates(row, candidates);
    const links = row.availability === 'released' ? [...new Set(matches.flatMap(match => match.assets))] : [];
    const image = inventory.get(id);
    const permission = approved.get(id);
    let status = 'sem-imagem-na-fonte';
    if (row.availability !== 'released') status = 'aguarda-confirmacao-de-lancamento';
    else if (image?.kind === 'editorial') status = 'arte-editorial-publicada';
    else if (permission) status = 'importacao-autorizada';
    else if (matches.length > 1) status = 'variantes-a-revisar-e-sem-autorizacao';
    else if (links.length) status = 'candidato-sem-autorizacao';
    report.push([row.game, row.id, row.names?.en ?? row.name, row.availability, status,
      matches.map(match => match.externalId).join(' '), [...new Set(matches.map(match => match.source))].join(' '),
      links.join(' '), image?.path ?? '', permission?.source ?? '', permission?.credit ?? '',
      permission?.terms ?? '', permission?.scope ?? '', permission?.reviewedOn ?? '']);
  }

  // Validate the entire batch before publishing any changes. The manifest is replaced last.
  if (newImages.size) {
    for (const [target, bytes] of newImages) {
      await mkdir(dirname(target), { recursive:true });
      await writeFile(target + '.tmp', bytes);
    }
    await writeFile(registryPath + '.tmp', JSON.stringify([...inventory.values()], null, 2) + '\n');
    for (const target of newImages.keys()) await rename(target + '.tmp', target);
    await rename(registryPath + '.tmp', registryPath);
  }
  await mkdir(dirname(options.report), { recursive:true });
  await writeFile(options.report, report.map(row => row.map(field => field.replace(/[\t\r\n]/g, ' ') || '-').join('\t')).join('\n') + '\n');
  console.log(metaRoster.length + ' registros auditados; ' + newImages.size + ' arquivos importados.');
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
