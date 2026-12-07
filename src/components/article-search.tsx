'use client';

import { Children, useState, type ReactNode } from 'react';
import { useSearchParams } from 'next/navigation';
import type { Locale } from '@/i18n/locales';

const copy = {
  'pt-BR': ['Buscar por título, categoria ou jogo', 'Limpar', 'artigo encontrado', 'artigos encontrados', 'Tente outro título ou o nome do jogo.'],
  en: ['Search by title, category, or game', 'Clear', 'guide found', 'guides found', 'Try another title or the game name.'],
  es: ['Busca por título, categoría o juego', 'Borrar', 'guía encontrada', 'guías encontradas', 'Prueba otro título o el nombre del juego.'],
} as const;
const filterCopy = {
  'pt-BR': ['Categoria', 'Todas as categorias'],
  en: ['Category', 'All categories'],
  es: ['Categoría', 'Todas las categorías'],
} as const;

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
}

export function ArticleSearch({ terms, categories, children, locale = 'pt-BR' }: {
  terms: string[]; categories: string[]; children: ReactNode; locale?: Locale;
}) {
  const [label, clear, single, multiple, empty] = copy[locale];
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [category, setCategory] = useState('');
  const [categoryLabel, all] = filterCopy[locale];
  const words = normalize(query).trim().split(/\s+/);
  const cards = Children.toArray(children);
  const results = terms.map((term, i) => (!category || categories[i] === category) &&
    words.every((word) => normalize(term).includes(word)) ? cards[i] : null).filter(Boolean);
  return <>
    <label className="search-label" htmlFor="article-query">{label}</label>
    <div className="search-bar"><input id="article-query" type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
      <button type="button" onClick={() => { setQuery(''); setCategory(''); }} disabled={!query && !category}>{clear}</button></div>
    <label className="search-label" htmlFor="article-category">{categoryLabel}</label>
    <select id="article-category" className="button secondary" value={category} onChange={event => setCategory(event.target.value)}>
      <option value="">{all}</option>
      {[...new Set(categories)].sort((a,b)=>a.localeCompare(b,locale)).map(value=><option key={value}>{value}</option>)}
    </select>
    <p className="my-4" role="status">{results.length} {results.length === 1 ? single : multiple}</p>
    {results.length ? <div className="editorial-grid">{results}</div> : <p>{empty}</p>}
  </>;
}
