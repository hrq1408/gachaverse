'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { editorialPage, filterEditorial, platformNames, type DiscoveryRow } from '@/lib/editorial-discovery';
import { trackAction } from '@/lib/analytics';
import type { Locale } from '@/i18n/locales';

const copy = {
  'pt-BR': { search:'Buscar notícias', game:'Jogo', platform:'Plataforma', desk:'Editoria', all:'Todas as opções', empty:'Nenhuma notícia corresponde à busca.', previous:'Anterior', next:'Próxima', page:'Página', of:'de', result:'resultado', results:'resultados', reset:'Limpar filtros' },
  en: { search:'Search news', game:'Game', platform:'Platform', desk:'Desk', all:'All options', empty:'No news matches your search.', previous:'Previous', next:'Next', page:'Page', of:'of', result:'result', results:'results', reset:'Clear filters' },
  es: { search:'Buscar noticias', game:'Juego', platform:'Plataforma', desk:'Sección', all:'Todas las opciones', empty:'Ninguna noticia coincide con tu búsqueda.', previous:'Anterior', next:'Siguiente', page:'Página', of:'de', result:'resultado', results:'resultados', reset:'Borrar filtros' },
};
const initial = { query:'', game:'', category:'', platform:'' };

export function EditorialDiscovery({ entries, locale, games, desks }: {
  entries: (DiscoveryRow & { card: ReactNode })[]; locale: Locale;
  games: {value:string; label:string}[]; desks: {value:string; label:string}[];
}) {
  const labels = copy[locale];
  const [enabled, setEnabled] = useState(false);
  const [filters, setFilters] = useState(initial);
  const [page, setPage] = useState(1);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setEnabled(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  const filtered = Boolean(filters.query.trim() || filters.game || filters.category || filters.platform);
  const results = filterEditorial(filtered ? entries : entries.filter(row => !row.featured), filters);
  const pagination = editorialPage(results, page, 8);
  const platforms = [...new Set(entries.flatMap(row => row.platforms))].sort();
  const visible = enabled ? pagination.rows : results;

  function change(field: keyof typeof initial, value: string) {
    setFilters(current => ({...current, [field]:value}));
    setPage(1);
    if (field !== 'query') trackAction('editorial_filter_change', { filter:field, selection:value || 'all', locale });
  }
  function turn(next: number) {
    setPage(next);
    trackAction('editorial_pagination', { locale, page_number:String(next) });
  }

  return <div className="editorial-discovery" data-filtered={filtered ? 'true' : undefined}>
    {enabled && <div className="editorial-filter-row" role="search" aria-label={labels.search}>
      <label>{labels.search}<input type="search" value={filters.query} onChange={event => change('query',event.target.value)} /></label>
      {([
        ['game', labels.game, games], ['platform', labels.platform, platforms.map(value => ({value,label:platformNames[value]}))],
        ['category', labels.desk, desks],
      ] as const).map(([key, label, options]) => <label key={key}>{label}
        <select value={filters[key]} onChange={event => change(key,event.target.value)}>
          <option value="">{labels.all}</option>{options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>)}
      {filtered && <button className="button secondary" onClick={() => {setFilters(initial);setPage(1);}}>{labels.reset}</button>}
    </div>}
    {enabled && <p className="editorial-result-status" aria-live="polite">{results.length} {results.length === 1 ? labels.result : labels.results}</p>}
    <div className="news-feed-grid" data-editorial-feed>{visible.map(entry => <div key={entry.id}>{entry.card}</div>)}</div>
    {visible.length === 0 && <p>{labels.empty}</p>}
    {enabled && pagination.pages > 1 && <nav className="editorial-pager" aria-label={labels.page}>
      <button className="button secondary" disabled={pagination.current === 1} onClick={() => turn(pagination.current - 1)}>{labels.previous}</button>
      <span aria-live="polite">{labels.page} {pagination.current} {labels.of} {pagination.pages}</span>
      <button className="button secondary" disabled={pagination.current === pagination.pages} onClick={() => turn(pagination.current + 1)}>{labels.next}</button>
    </nav>}
  </div>;
}
