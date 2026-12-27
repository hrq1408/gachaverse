import MarkdownIt from 'markdown-it';
import { publicPaths } from '../../src/content/editorial';
import { gameHubPath, toolPages, toolPath } from '../../src/i18n/tools';
import { editorialDay, slotsForPublished } from './daily-budget';
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { stringify } from 'yaml';
import { z } from 'zod';
import { articles, loadArticles } from '../../src/content/articles';
import { games } from '../../src/content/catalog';
import { redemptionCodes } from '../../src/content/redemption';
import { gameEvents } from '../../src/content/petit-planet';
import { banners } from '../../src/content/banners';
import { freeGameCalendar, gamingCalendar } from '../../src/content/gaming-calendar';
import { loadTranslations, publishedTranslations, readTranslation, sourceRevision, translationPath } from '../../src/i18n/articles';
import { codeStatus } from '../../src/lib/redemption-status';
import { similar } from './draft';
import { collectTrends, discoverVideos, monitorStorefronts, normalize, sourceKey } from './daily';
import { gamingCategories, officialEditorialUrl } from '../../src/lib/gaming-editorial';
import { minimumNewArticleWords, textWords } from '../../src/lib/editorial-quality';

const queueDir = 'docs/editorial-engine/fila-publicacao';
const locales = ['pt-BR','en','es'] as const;
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(95);
const text = (max: number) => z.string().trim().min(1).max(max);
const local = z.object({
  slug, title: text(130), description: text(170), alt: text(140),
  intro: text(1500), sections: z.array(z.object({ title: text(130), body: text(4500) }).strict()).min(2).max(6),
}).strict();

const art = {
  trade: ['#306550','#baf4ca','M-116-55H116V-8H-116zM-92-8v108H92V-8M-24 93V15H43v78M-123-55l35-58H88l35 58M-95 114H95'],
  quest: ['#4a449c','#e0ddff','M-93-61h186l8 37-28 28-12 71-61-27-61 27-12-71-28-28zM0-31l14 29 32 5-23 22 5 32L0 43l-28 14 5-32-23-22 32-5z'],
  banner: ['#853c79','#ffceef','M-69-113H69v226L0 76l-69 37zM0-61l18 27 31 7-29 15L0 19l-20-31-29-15 31-7z'],
  release: ['#23678e','#e1faff','M-80 54c-7-80 50-145 160-167C78-6 45 51-40 78zm52-25L92 80M-46 34l-50 45m-23 18 24-24m-6 55 59-59M13-35a19 19 0 1 1 38 0 19 19 0 0 1-38 0z'],
  trophy: ['#684921','#ffde8a','M-58-95H58v58a58 58 0 0 1-116 0zm0 10h-63v31a43 43 0 0 0 55 43m124-74h63v31a43 43 0 0 1-55 43M0 21v65m-58 19h116M-38 86h76'],
} as const;
const source = z.object({ title: text(160), url:z.url().refine(officialEditorialUrl) }).strict();
const evidence = z.object({
  claim: text(450), url: z.url().refine(officialEditorialUrl), finding: text(650),
}).strict();
const coverArt = z.discriminatedUnion('origin', [
  z.object({ origin: z.literal('original'), asset: slug, credit: text(160) }).strict(),
  z.object({ origin: z.literal('licensed'), asset: slug, credit: text(160),
    terms: z.url().refine(officialEditorialUrl) }).strict(),
]);
const packSchema = z.object({
  id:slug, subject:slug.optional(), importance:z.enum(['routine','notable','major']).optional(), game:z.enum(games.map(game=>game.slug)).optional(), category:z.enum(gamingCategories).optional(),
  kind:z.enum(['noticia','lancamento-gratuito','codigo','banner','evento']),
  reviewed:z.literal(true), evidence:z.array(evidence).min(2).max(12).optional(), sources:z.array(source).min(2).max(6),
  reviewedOn:z.iso.date(), publishBy:z.iso.date(), version:text(22).optional(),
  cover:z.enum(['trade','quest','banner','release','trophy']), coverArt: coverArt.optional(), related:z.array(slug).min(1).max(4),
  locales:z.object({'pt-BR':local,en:local,es:local}).strict(),
}).strict().refine(row=>row.id===row.locales['pt-BR'].slug&&row.reviewedOn<=row.publishBy)
  .refine(row=>!!row.game||!!row.category,'Pauta geral precisa de uma editoria')
  .refine(row=>new Set(row.sources.map(source=>sourceKey(source.url))).size===row.sources.length,'Fontes duplicadas')
  .refine(row => !row.evidence || (
    new Set(row.evidence.map(item => sourceKey(item.url))).size >= 2 &&
    row.evidence.every(item => row.sources.some(source => sourceKey(source.url) === sourceKey(item.url)))
  ), 'Evidências devem cobrir duas fontes distintas do pacote');

type Pack = z.infer<typeof packSchema>;

function packWords(copy: Pack['locales']['en'], locale: string) {
  const prose = [copy.intro, ...copy.sections.map(section => section.body)].join('\n').replace(/\]\([^)]*\)/g, ']');
  return textWords(prose, locale);
}

export function publicationQualityIssues(pack: Pick<Pack, 'locales' | 'evidence'>) {
  const issues = pack.evidence ? [] : ['evidencias-factuais-ausentes'];
  for (const locale of locales) {
    const copy = pack.locales[locale];
    if (packWords(copy, locale) < minimumNewArticleWords) issues.push('texto-abaixo-do-piso:' + locale);
    const prose = [copy.intro, ...copy.sections.map(section => section.body)].map(normalize);
    if (new Set(prose).size !== prose.length) issues.push('secao-repetida:' + locale);
  }
  return issues;
}

async function cover(pack: Pack) {
  if (pack.coverArt) {
    const bytes = await readFile(join('public', 'images', 'artigos', pack.coverArt.asset + '.webp'));
    const metadata = await sharp(bytes).metadata();
    if (metadata.format !== 'webp' || metadata.width !== 1200 || metadata.height !== 675 || bytes.length > 150_000) {
      throw new Error('Capa editorial deve ser WebP de 1200 × 675 e até 150 KB.');
    }
    return bytes;
  }
  const [accent,ink,glyph]=art[pack.cover];
  const seed=createHash('sha256').update(pack.id).digest();
  const points=Array.from({length:64},(_,i)=>
    `<circle cx="${(i*283+seed[0])%1200}" cy="${(i*157+seed[1])%675}" r="${i%3+1}" opacity=".4"/>`).join('');
  const angle=seed[2]%40-20;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675">
    <defs><radialGradient id="space"><stop stop-color="${accent}"/><stop offset="1" stop-color="#131528"/></radialGradient></defs>
    <path d="M0 0H1200V675H0z" fill="url(#space)"/>
    <g fill="${ink}">${points}</g>
    <g fill="none" stroke="${ink}" opacity=".32"><circle cx="600" cy="337" r="235" stroke-dasharray="4 12"/>
    <ellipse cx="600" cy="337" rx="430" ry="118" transform="rotate(${angle} 600 337)"/>
    <ellipse cx="600" cy="337" rx="440" ry="130" transform="rotate(${angle} 600 337)"/></g>
    <circle cx="600" cy="337" r="181" fill="#141625" opacity=".7"/>
    <path d="${glyph}" transform="translate(600 337) scale(1.2)" fill="none" stroke="${ink}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>
    </svg>`;
  const bytes=await sharp(Buffer.from(svg)).webp({quality:82}).toBuffer();
  if(bytes.length>150_000) throw new Error('Capa acima de 150 KB.');
  return bytes;
}

const markdown = (meta: object, copy: Pack['locales']['en']) => '---\n'+stringify(meta)+'---\n\n'+
  [copy.intro,...copy.sections.flatMap(section=>['## '+section.title,section.body])].join('\n\n')+'\n';
const linkParser = new MarkdownIt();
const portalOrigins = new Set(['https://gachaversehub.com', 'https://gachaverse.pages.dev']);
const publicLinkPaths = new Set([
  ...publicPaths(),
  ...publishedTranslations.map(translationPath),
  ...locales.flatMap(locale => [
    ...toolPages.map(tool => toolPath(tool, locale)),
    ...games.flatMap(game => [gameHubPath(game.slug, locale), toolPath('codes', locale) + game.slug + '/']),
  ]),
]);

export function validateEditorialLinks(copy: Pack['locales']['en'], locale: typeof locales[number]) {
  const raw = [copy.intro, ...copy.sections.map(section => section.body)].join('\n\n');
  const known = new Set([...publicLinkPaths, '/', '/en/', '/es/', '/en/guides/', '/es/guias/', '/jogos/', '/en/games/', '/es/juegos/']);
  for (const token of linkParser.parse(raw, {})) {
    for (const child of token.children ?? []) {
      const href = child.type === 'link_open' ? child.attrGet('href') : null;
      if (typeof href !== 'string' || !href || href.startsWith('#')) continue;
      const url = new URL(href, 'https://gachaversehub.com/');
      if (portalOrigins.has(url.origin) && (!href.startsWith('/') && !URL.canParse(href) || !known.has(url.pathname))) {
        throw new Error('Link interno inválido (' + locale + '): ' + href);
      }
    }
  }
  if (locale === 'pt-BR') return;
  const original = articles[0];
  readTranslation(markdown({
    editorialId: original.slug, slug: copy.slug, status: 'published', reviewed: true,
    sourceRevision: sourceRevision(original), title: copy.title, description: copy.description, imageAlt: copy.alt,
  }, copy), locale, [original]);
}

const filesMade: string[] = [];
async function create(file: string, value: string | Buffer) {
  await writeFile(file,value,{flag:'wx'});
  filesMade.push(file);
}

async function queue(today: string, trending: Set<string>, proposed?: Pack, retained: { id: string; reason: string }[] = []) {
  const entries = await Promise.all((await readdir(queueDir)).filter(file=>file.endsWith('.json')).sort()
    .map(async file=>packSchema.parse(JSON.parse(await readFile(join(queueDir,file),'utf8')))));
  const slots = slotsForPublished(articles, today);
  if (!slots) {
    if (proposed) throw new Error('Limite editorial diário alcançado.');
    retained.push({ id: '*', reason: 'limite-diario' });
    return [];
  }
  if(new Set(entries.map(entry=>entry.id)).size!==entries.length) throw new Error('Pauta duplicada na fila.');
  if (proposed) {
    const conflict = entries.some(entry => entry.id === proposed.id ||
      entry.locales.en.slug === proposed.locales.en.slug || entry.locales.es.slug === proposed.locales.es.slug ||
      sourceKey(entry.sources[0].url) === sourceKey(proposed.sources[0].url));
    if (conflict) throw new Error('O pacote conflita com a fila existente.');
    entries.splice(0, entries.length, proposed);
  }
  const files = new Set(await readdir('content/artigos'));
  const publishedSources = new Set(articles.flatMap(row=>row.fontes.slice(0,1).map(source=>sourceKey(source.url))));
  const selected: Pack[]=[];
  const priority=(row: Pack)=>row.game&&trending.has(row.game)?1:0;
  // Conteúdo próprio primeiro: jogos do catálogo (com calculadora, códigos e calendário) antes da pauta gamer geral,
  // e códigos e banners antes de notícias.
  const catalog=(row: Pack)=>row.game?0:1;
  const kindOrder: Record<Pack['kind'],number>={codigo:0,banner:1,evento:2,noticia:3,'lancamento-gratuito':4};
  for(const entry of entries.sort((a,b)=>priority(b)-priority(a) || catalog(a)-catalog(b) ||
    kindOrder[a.kind]-kindOrder[b.kind] || a.publishBy.localeCompare(b.publishBy))) {
    const pt = entry.locales['pt-BR'];
    if (files.has(entry.id + '.md')) continue;
    const reason = entry.reviewedOn > today ? 'revisao-futura' : entry.publishBy < today ? 'prazo-editorial-encerrado' : undefined;
    const qualityIssues = reason ? [] : publicationQualityIssues(entry);
    if (reason || qualityIssues.length) {
      retained.push({ id: entry.id, reason: reason ?? qualityIssues.join(', ') });
      continue;
    }
    if (selected.length === slots) {
      retained.push({ id: entry.id, reason: 'limite-diario' });
      continue;
    }
    if(!entry.related.every(id=>articles.some(article=>article.slug===id))) throw new Error('Pauta com artigo relacionado ausente: '+entry.id);
    const primary = sourceKey(entry.sources[0].url);
    if(publishedSources.has(primary) || selected.some(row => row.game === entry.game && similar(row.locales["pt-BR"].title, pt.title, 0.85)) || articles.some(article=>(entry.game?article.jogos.includes(entry.game):!article.jogos.length) &&
      (normalize(article.titulo)===normalize(pt.title) || similar(article.titulo,pt.title,0.85)))) {
      retained.push({ id: entry.id, reason: 'pauta-ou-fonte-duplicada' });
      continue;
    }
    for(const lang of ['en','es'] as const){
      if(publishedTranslations.some(row=>row.locale===lang&&row.slug===entry.locales[lang].slug) ||
        selected.some(row=>row.locales[lang].slug===entry.locales[lang].slug)) throw new Error('Slug localizado duplicado: '+entry.id);
    }
    selected.push(entry);
    publishedSources.add(primary);

  }
  return selected;
}

async function publish(packs: Pack[], today: string) {
  for(const pack of packs) {
    if (pack.evidence) for (const locale of locales) validateEditorialLinks(pack.locales[locale], locale);
    const image='/images/artigos/'+pack.id+'.webp';
    await create('public'+image,await cover(pack));
    const pt=pack.locales['pt-BR'];
    await create('content/artigos/'+pack.id+'.md',markdown({
      status:'publicado',revisado:true,titulo:pt.title,slug:pack.id,descricao:pt.description,jogos:pack.game?[pack.game]:[],
      categoria:pack.category??'artigos',noticia:pack.kind==='noticia'||pack.kind==='evento'||pack.category==='noticias'?true:undefined,
      editorial: { subject: pack.subject ?? pack.game, importance: pack.importance ?? (pack.kind === 'evento' ? 'notable' : 'routine') },
      autor:'Equipe editorial do GachaVerse',publicacao:today,atualizacao:today,
      imagem:image,textoAlternativo:pt.alt,legendaImagem:pack.coverArt?.credit ?? 'Ilustração geométrica original do GachaVerse.',
      ...(pack.version?{versao:pack.version}:{}),fontes:pack.sources.map(s=>({titulo:s.title,url:s.url})),relacionados:pack.related,
    },pt));
    const all=loadArticles();
    const original=all.find(row=>row.slug===pack.id)!;
    for(const lang of ['en','es'] as const){
      const data=pack.locales[lang];
      await create('content/traducoes/'+lang+'/'+data.slug+'.md',markdown({
        editorialId:pack.id,slug:data.slug,status:'published',reviewed:true,sourceRevision:sourceRevision(original),
        title:data.title,description:data.description,imageAlt:data.alt,
      },data));
    }
    const translations=loadTranslations(undefined,all).filter(row=>row.editorialId===pack.id);
    if(translations.length!==locales.length-1||translations.some(row=>!row.indexable||row.stale)||
      !(await stat('public'+image)).isFile()) throw new Error('Paridade trilíngue não confirmada: '+pack.id);
  }
}

async function main() {
  const now=new Date();
  const today=editorialDay(now);
  if (process.argv[2] === '--validate-pack') {
    const file = process.argv[3];
    if (!file || (await stat(file)).size > 128_000) throw new Error('Arquivo do pacote inválido.');
    const candidate = packSchema.parse(JSON.parse(await readFile(file, 'utf8')));
    const issues = publicationQualityIssues(candidate);
    if (issues.length) throw new Error('Qualidade editorial: ' + issues.join(', '));
    for (const locale of locales) validateEditorialLinks(candidate.locales[locale], locale);
    if (candidate.coverArt) await cover(candidate);
    if (candidate.reviewedOn !== today) throw new Error('O pacote precisa da data de revisão atual.');
    if ((await queue(today, new Set(), candidate)).length !== 1) throw new Error('Pacote duplicado ou fora da validade.');
    console.log('Pacote validado: ' + candidate.id);
    return;
  }
  const used=new Set(articles.flatMap(row=>row.fontes.map(source=>sourceKey(source.url))));
  const [trends,video,stores]=await Promise.all([collectTrends(),discoverVideos(process.env.EDITORIAL_YOUTUBE_SNAPSHOT,now,used),monitorStorefronts()]);
  const trending=new Set(trends.flatMap(market=>market.items.flatMap(item=>item.games)));
  const retained: { id: string; reason: string }[] = [];
  const selected=await queue(today,trending,undefined,retained);
  const recentCodes=redemptionCodes.filter(row=>row.publishedOn&&Date.parse(row.publishedOn)>=now.getTime()-7*86_400_000)
    .map(row=>({game:row.game,code:row.code,status:codeStatus(row,now.getTime())}));
  const upcomingEvents=gameEvents.filter(row=>row.start&&Date.parse(row.start)>=now.getTime()&&
    Date.parse(row.start)<=now.getTime()+7*86_400_000).map(({id,game,start,source})=>({id,game,start,source}));
  const relevantBanners=banners.filter(row=>row.end>=today&&Date.parse(row.start)<=now.getTime()+7*86_400_000)
    .map(({id,game,start,end,source})=>({id,game,start,end,source}));
  const freeGames=freeGameCalendar.map(row=>({...row,status:row.endsAt&&Date.parse(row.endsAt)<=now.getTime()
    ?'encerrado':Date.parse(row.startsAt)>now.getTime()?'programado':'aberto'}));
  const knownPetitCodes = new Set(redemptionCodes.filter(row => row.game === 'petit-planet').map(row => row.code.toUpperCase()));
  video.petitPlanetCodes = video.petitPlanetCodes.filter(candidate => !knownPetitCodes.has(candidate.code.toUpperCase()));
  const report={collection:{date:today,slot:process.env.EDITORIAL_COLLECTION_SLOT ?? 'avulsa'},trends,video,stores,catalog:{recentCodes,upcomingEvents,relevantBanners,gamingCalendar,freeGames},
    selected:selected.map(row=>({id:row.id,game:row.game,category:row.category,kind:row.kind})),retained,published:[] as string[]};
  if(process.argv.includes('--publish')){
    await publish(selected,today);
    report.published=selected.map(row=>row.id);
  }
  const output=process.env.EDITORIAL_REPORT_DIR;
  if(output){
    await mkdir(output,{recursive:true});
    await writeFile(join(output,'relatorio.json'),JSON.stringify(report,null,2)+'\n');
    await writeFile(join(output,'arquivos.txt'),filesMade.join('\n')+(filesMade.length?'\n':''));
  }
  console.log(JSON.stringify({trends:trends.map(market=>({country:market.country,status:market.status,matches:market.items.length})),
    video:video.status,candidates:video.items.length,selected:report.selected,published:report.published}));
}

if (process.argv[1]?.endsWith('publish-daily.ts')) main().catch(error=>{console.error(error);process.exitCode=1;});
