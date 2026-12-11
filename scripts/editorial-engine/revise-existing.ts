import { dailyRevisionSlots, editorialSlots } from './daily-budget';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { mkdir, readFile, readdir, writeFile, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import MarkdownIt from 'markdown-it';
import { parse, stringify } from 'yaml';
import { z } from 'zod';
import { articles, readArticleMarkdown } from '../../src/content/articles';
import { officialEditorialUrl } from '../../src/lib/gaming-editorial';
import { publishedTranslations, readTranslation, sourceRevision } from '../../src/i18n/articles';
import { sourceKey } from './daily';
import { articleWords, indexingDecision, minimumNewArticleWords } from '../../src/lib/editorial-quality';

const languages = ['pt-BR', 'en', 'es'] as const;
type Language = typeof languages[number];
type Versions<T> = Record<Language, T>;
const hash = (text: string) => createHash('sha256').update(text.replace(/\r\n/g, '\n')).digest('hex');
const text = (max: number) => z.string().trim().min(1).max(max);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120);
const evidence = z.object({
  url: z.url().refine(officialEditorialUrl), title: text(140), claim: text(500), finding: text(550),
}).strict();
const hashRule = z.string().regex(/^[a-f0-9]{64}$/);
const verdictSchema = z.discriminatedUnion('decision', [
  z.object({ decision: z.literal('approve'), sha256: hashRule }).strict(),
  z.object({
    decision: z.literal('hold'), sha256: hashRule,
    category: z.enum(['conflito-factual', 'fonte-insuficiente', 'direitos-incertos', 'contribuicao-insuficiente']),
    reason: text(500), claim: text(500), evidenceNeeded: text(500),
  }).strict(),
]);

export function readRevisionVerdict(input: unknown, expectedHash: string) {
  const verdict = verdictSchema.parse(input);
  if (verdict.sha256 !== expectedHash.toLowerCase()) throw new Error('Parecer factual de outro pacote.');
  return verdict;
}

const edit = z.object({
  before: text(900).optional(), after: text(1400),
}).strict();
export const revisionSchema = z.object({
  slug, base: z.object({ 'pt-BR': hashRule, en: hashRule, es: hashRule }).strict(),
  reason: text(480), evidence: z.array(evidence).min(2).max(6),
  edits: z.object({ 'pt-BR': edit, en: edit, es: edit }).strict(),
  conflicts: z.literal(false), imageRights: z.literal('unchanged'),
}).strict().refine(row => new Set(row.evidence.map(item => sourceKey(item.url))).size === row.evidence.length,
  'Use evidências de páginas oficiais distintas.');
type Revision = z.infer<typeof revisionSchema>;
const markdown = new MarkdownIt({ html: false });
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
function split(source: string) {
  const normalized = source.replace(/\r\n/g, '\n');
  const parts = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(normalized);
  if (!parts) throw new Error('Front matter editorial ausente.');
  return { meta: parse(parts[1]), body: parts[2].trim() };
}
function paragraph(value: string) {
  const tokens = markdown.parse(value, {});
  if (tokens.length !== 3 || tokens[0].type !== 'paragraph_open' || !tokens[1].children?.every(
    token => ['text', 'em_open', 'em_close', 'strong_open', 'strong_close'].includes(token.type),
  ) || /</.test(value)) throw new Error('A edição deve conter apenas um parágrafo sem links, imagens ou HTML.');
  return (tokens[1].children ?? []).map(token => token.content).join('').normalize('NFKC').replace(/\s+/g, ' ').trim();
}
export function revisionDigest(revision: Revision) {
  return hash(JSON.stringify([revision.slug, ...languages.map(lang => paragraph(revision.edits[lang].after))])).slice(0, 24);
}

export function prepareRevision(input: unknown, documents: Partial<Versions<string>>, date: string, publicDir = 'public') {
  const revision = revisionSchema.parse(input);
  const today = z.iso.date().parse(date);
  const values = {} as Versions<ReturnType<typeof split>>;
  const next = {} as Versions<string>;
  const referenceNumbers = (value: string) => value.match(/\p{Nd}+/gu) ?? [];
  const expected = referenceNumbers(paragraph(revision.edits['pt-BR'].after));
  const mode = Boolean(revision.edits['pt-BR'].before);
  for (const lang of languages) {
    const raw = documents[lang];
    if (!raw) throw new Error('Tradução ausente: ' + lang);
    if (hash(raw) !== revision.base[lang]) throw new Error('Hash desatualizado: ' + lang);
    const { before, after } = revision.edits[lang];
    const plain = paragraph(after);
    if (!same(referenceNumbers(plain), expected) || Boolean(before) !== mode) {
      throw new Error('A revisão precisa preservar a correspondência factual e o mesmo tipo de edição nos três idiomas.');
    }
    const row = split(raw);
    const normalized = plain.toLocaleLowerCase(lang);
    const blocks = row.body.split(/\n[ \t]*\n/);
    if (blocks.some(block => {
      try { return paragraph(block).toLocaleLowerCase(lang) === normalized; }
      catch { return false; }
    })) throw new Error('Revisão duplicada: ' + lang);
    if (before) {
      paragraph(before);
      if (blocks.filter(block => block === before).length !== 1) throw new Error('Parágrafo-base deve existir uma única vez: ' + lang);
      const segments = row.body.split(/(\n[ \t]*\n)/);
      row.body = segments.map(segment => segment === before ? after : segment).join('');
    } else {
      row.body += '\n\n' + after;
    }
    values[lang] = row;
  }
  const original = values['pt-BR'];
  if (original.meta.slug !== revision.slug || original.meta.publicacao > today || original.meta.atualizacao > today) {
    throw new Error('Original incompatível com a revisão.');
  }
  const serialize = ({ meta, body }: ReturnType<typeof split>) => '---\n' + stringify(meta, { lineWidth: 0 }) + '---\n\n' + body + '\n';
  original.meta.atualizacao = today;
  const existing = new Set((original.meta.fontes as { url: string }[]).map(item => sourceKey(item.url)));
  original.meta.fontes.push(...revision.evidence.filter(item => !existing.has(sourceKey(item.url)))
    .map(item => ({ titulo: item.title, url: item.url })));
  next['pt-BR'] = serialize(original);
  const loaded = readArticleMarkdown(next['pt-BR'], publicDir);
  if (!loaded) throw new Error('O original deve permanecer publicado.');
  for (const lang of ['en', 'es'] as const) {
    const row = values[lang];
    if (row.meta.editorialId !== revision.slug) throw new Error('Tradução de outro artigo: ' + lang);
    row.meta.sourceRevision = sourceRevision(loaded);
    next[lang] = serialize(row);
    if (!readTranslation(next[lang], lang, [loaded]).indexable) throw new Error('Tradução deve permanecer publicada: ' + lang);
  }
  return { revision, next, digest: revisionDigest(revision) };
}

function paths(slug: string) {
  const original = articles.find(article => article.slug === slug);
  const translation = (locale: 'en' | 'es') => publishedTranslations.find(item => item.editorialId === slug && item.locale === locale);
  const en = translation('en');
  const es = translation('es');
  if (!original || !en || !es) throw new Error('São necessárias três versões publicadas.');
  if (en.stale || es.stale) throw new Error('Tradução já desatualizada requer uma revisão integral.');
  return { 'pt-BR': 'content/artigos/' + slug + '.md', en: 'content/traducoes/en/' + en.slug + '.md',
    es: 'content/traducoes/es/' + es.slug + '.md' };
}
const receipts = 'docs/editorial-engine/revisoes-aplicadas';

async function main() {
  const [mode, file, approval] = process.argv.slice(2);
  if (mode === '--progress') {
    const rows = JSON.parse(await readFile('docs/editorial-engine/inventario-revisao.json', 'utf8')) as
      { slug: string; status: string }[];
    const names = await readdir(receipts).catch(error => {
      if (error.code === 'ENOENT') return [] as string[];
      throw error;
    });
    const published = await Promise.all(names.filter(name => name.endsWith('.json'))
      .map(async name => JSON.parse(await readFile(join(receipts, name), 'utf8')) as { slug: string; date: string }));
    const revised = new Set(published.map(entry => entry.slug));
    console.log(JSON.stringify(rows.map(row => revised.has(row.slug) ? { ...row, status: 'revisado', fase: 4 } : row), null, 2));
    return;
  }
  if (mode === '--budget') {
    const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo', dateStyle: 'short' }).format();
    const queued = new Set(await readdir('docs/editorial-engine/fila-publicacao'));
    const articlesToday = articles.filter(row => row.publicacao === date && queued.has(row.slug + '.json'));
    console.log(JSON.stringify({ articles: editorialSlots(articlesToday.map(row => row.slug)), revisions: await dailyRevisionSlots(date) }));
    return;
  }
  if (mode === '--inventory') {
    const inventory = articles.flatMap(article => {
      try {
        const files = paths(article.slug);
        const decision = indexingDecision(article, 'pt-BR');
        const words = articleWords(article.html, 'pt-BR');
        return [{ slug: article.slug, files, base: Object.fromEntries(languages.map(lang => [lang, hash(readFileSync(files[lang], 'utf8'))])),
          words, indexado: decision.index, ...(!decision.index && { motivo: decision.reason }),
          expandir: decision.index ? words < minimumNewArticleWords : decision.reason === 'curta' }];
      } catch { return []; }
    });
    // Matérias fora do índice por serem curtas vêm primeiro: expandi-las devolve a página ao Google.
    inventory.sort((a, b) => Number(b.expandir) - Number(a.expandir) || a.words - b.words);
    await writeFile(file, JSON.stringify(inventory, null, 2));
    return;
  }
  if (mode === '--verdict') {
    const raw = await readFile(file);
    const result = readRevisionVerdict(JSON.parse(await readFile(approval, 'utf8')), createHash('sha256').update(raw).digest('hex'));
    console.log(JSON.stringify(result));
    return;
  }
  if (!['--validate', '--apply'].includes(mode) || !file || (await stat(file)).size > 48_000) throw new Error('Arquivo de revisão inválido.');
  const raw = await readFile(file);
  const revision = revisionSchema.parse(JSON.parse(raw.toString('utf8')).reviewExisting);
  const files = paths(revision.slug);
  const original = Object.fromEntries(languages.map(lang => [lang, readFileSync(files[lang], 'utf8')]));
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo', dateStyle: 'short' }).format();
  const { next, digest } = prepareRevision(revision, original, today);
  if (mode === '--apply' && !(await dailyRevisionSlots(today))) throw new Error('Limite diário de revisões alcançado.');
  const receipt = join(receipts, revision.slug + '-' + digest + '.json').replaceAll('\\', '/');
  if (await stat(receipt).then(() => true, error => {
    if (error.code === 'ENOENT') return false;
    throw error;
  })) throw new Error('Revisão já registrada.');
  if (mode === '--apply') {
    const decision = readRevisionVerdict(JSON.parse(await readFile(approval, 'utf8')), createHash('sha256').update(raw).digest('hex'));
    if (decision.decision !== 'approve') throw new Error('A revisão está retida para conferência humana.');
    const written: Language[] = [];
    try {
      await mkdir(dirname(receipt), { recursive: true });
      for (const lang of languages) {
        if (hash(await readFile(files[lang], 'utf8')) !== revision.base[lang]) throw new Error('Arquivo alterado durante aplicação: ' + lang);
      }
      for (const lang of languages) {
        written.push(lang);
        await writeFile(files[lang], next[lang]);
      }
      await writeFile(receipt, JSON.stringify({ date: today, ...revision, review: decision }, null, 2) + '\n', { flag: 'wx' });
    } catch (error) {
      await Promise.all(written.map(lang => writeFile(files[lang], original[lang])));
      throw error;
    }
  }
  console.log(JSON.stringify({ files: [...Object.values(files), receipt] }));
}

if (process.argv[1]?.endsWith('revise-existing.ts')) {
  main().catch(error => { console.error(error); process.exitCode = 1; });
}
