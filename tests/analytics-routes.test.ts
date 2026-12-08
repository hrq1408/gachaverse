import assert from 'node:assert/strict';
import test from 'node:test';
import { editorialSlug, measuredTool } from '../src/lib/analytics-routes';

test('eventos de leitura reconhecem artigos nos três idiomas e ignoram índices',()=>{
  for(const route of ['/artigos/guia/','/en/guides/guide/','/es/guias/guia/']) assert(editorialSlug(route));
  for(const route of ['/en/guides/','/es/guias/','/artigos/','/en/events/','/artigos/guia/privada/']) assert.equal(editorialSlug(route),undefined);
});

test('eventos das ferramentas usam um nome estável e excluem o painel privado',()=>{
  for(const route of ['/ferramentas/calculadora-pity/','/en/pity-calculator/','/es/calculadora-pity/']) assert.equal(measuredTool(route),'calculadora-pity');
  assert.equal(measuredTool('/en/meta-center/'),'build-lab');
  assert.equal(measuredTool('/es/centro-petit-planet/'),'petit-planet');
  assert.equal(measuredTool('/ferramentas/warp-tracker/painel/'),undefined);
});
