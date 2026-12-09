import assert from 'node:assert/strict';
import test from 'node:test';
import { editorialPage, filterEditorial, type DiscoveryRow } from '../src/lib/editorial-discovery';
import { agendaFor } from '../src/content/unified-agenda';

test('busca editorial tolera acentos e combina filtros sem adivinhar plataforma', () => {
  const entries: DiscoveryRow[] = [
    {id:'1',title:'Transmissão do jogo',description:'Dezembro',games:['petit-planet'],platforms:['pc'],category:'eventos',featured:false},
    {id:'2',title:'Transmissão do jogo',description:'Dezembro',games:['petit-planet'],platforms:[],category:'eventos',featured:false},
  ];
  assert.deepEqual(filterEditorial(entries,{query:'transmissao dezembro',game:'petit-planet',platform:'pc',category:'eventos'}).map(row=>row.id),['1']);
  assert.equal(filterEditorial(entries,{query:'x',game:'',platform:'',category:''}).length,0);
  assert.deepEqual(editorialPage(entries,10,1),{current:2,pages:2,rows:[entries[1]]});
  assert.deepEqual(editorialPage([],1,8),{current:1,pages:1,rows:[]});
});

test('agenda reúne fontes e tipos sem inventar datas ausentes', () => {
  const entries=agendaFor('2026-12-08');
  assert(entries.some(row=>row.kind==='broadcast'&&row.game==='honkai-star-rail'));
  assert(entries.some(row=>row.kind==='release'));
  assert(entries.some(row=>row.kind==='event'));
  assert(!entries.some(row=>row.id==='game-genshin-73-release'));
  assert.equal(new Set(entries.map(row=>row.id)).size,entries.length);
  assert.deepEqual(entries.map(row=>Date.parse(row.start)),entries.map(row=>Date.parse(row.start)).sort((a,b)=>a-b));
});
