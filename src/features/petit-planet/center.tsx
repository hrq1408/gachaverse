'use client';

import { useState, useSyncExternalStore } from 'react';
import type { Locale } from '@/i18n/locales';
import { kinds, matchesPlanetItem, planResources, readPlanetItems, type PlanetItem } from './planning';
import { petitLaunch } from '@/content/petit-planet';

const key = 'gachaverse:petit-planet:v1';
const change = key + ':change';
function subscribe(callback: () => void) {
  window.addEventListener(change, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(change, callback);
    window.removeEventListener('storage', callback);
  };
}
function snapshot() {
  try { return localStorage.getItem(key) ?? '[]'; } catch { return '[]'; }
}

const copy = {
  'pt-BR': {
    types: ['Checklist diário', 'Vizinhos', 'Agricultura', 'Pesca', 'Receitas', 'Recursos', 'Decoração', 'Eventos'],
    progress: 'Progresso da coleção', status: 'Estado', open: 'Pendentes', notes: 'Notas, ingredientes ou amizade', collection: 'Minha coleção e checklist', local: 'Anotações privadas, guardadas neste navegador. Elas podem ser apagadas ao limpar os dados do site.',
    name: 'Nome da tarefa ou item', category: 'Categoria', add: 'Adicionar', search: 'Buscar na coleção', all: 'Todas',
    favorites: 'Só favoritos', done: 'Concluído', remove: 'Remover', reset: 'Desmarcar tarefas diárias',
    empty: 'Nenhum item neste filtro.', error: 'Não foi possível salvar neste navegador.',
    planner: 'Planejador de cultivo e recursos', numbers: 'Informe valores do seu jogo. O cálculo usa o rendimento que você digitar.',
    target: 'Meta', stock: 'Em estoque', batch: 'Rendimento por lote', result: 'Faltam {missing} unidades · {batches} lotes',
    invalid: 'Use números inteiros. O rendimento deve ser de pelo menos uma unidade.',
    rates: 'Starsea Call', pending: 'Consulte as probabilidades no aviso oficial. A calculadora de chances depende de uma tabela de lançamento verificável.',
    neighbors: 'Vizinhos documentados', yunguo: 'O perfil oficial apresenta Yunguo como cultivadora. Adicione os vizinhos que encontrar à sua coleção.',
    source: 'Abrir fonte oficial',
  },
  en: {
    types: ['Daily checklist', 'Neighbors', 'Farming', 'Fishing', 'Recipes', 'Resources', 'Decor', 'Events'],
    progress: 'Collection progress', status: 'Status', open: 'Pending', notes: 'Notes, ingredients or friendship', collection: 'My collection and checklist', local: 'Private notes stored in this browser. Clearing site data may erase them.',
    name: 'Task or item name', category: 'Category', add: 'Add', search: 'Search collection', all: 'All',
    favorites: 'Favorites only', done: 'Completed', remove: 'Remove', reset: 'Uncheck daily tasks',
    empty: 'No items match this filter.', error: 'Could not save in this browser.',
    planner: 'Crop and resource planner', numbers: 'Use values from your game. The calculation uses the yield you enter.',
    target: 'Target', stock: 'In stock', batch: 'Yield per batch', result: '{missing} units short · {batches} batches',
    invalid: 'Use whole numbers and a yield of at least one unit.',
    rates: 'Starsea Call', pending: 'See the official odds notice. A probability calculator requires a verifiable launch table.',
    neighbors: 'Documented Neighbors', yunguo: 'Yunguo is a cultivator according to her official profile. Add Neighbors you meet to your collection.',
    source: 'Open official source',
  },
  es: {
    types: ['Lista diaria', 'Vecinos', 'Cultivo', 'Pesca', 'Recetas', 'Recursos', 'Decoración', 'Eventos'],
    progress: 'Progreso de la colección', status: 'Estado', open: 'Pendientes', notes: 'Notas, ingredientes o amistad', collection: 'Mi colección y lista diaria', local: 'Notas privadas guardadas en este navegador. Se pueden perder al borrar los datos del sitio.',
    name: 'Nombre de la tarea o del objeto', category: 'Categoría', add: 'Añadir', search: 'Buscar en la colección', all: 'Todas',
    favorites: 'Solo favoritos', done: 'Completado', remove: 'Quitar', reset: 'Desmarcar tareas diarias',
    empty: 'No hay elementos para este filtro.', error: 'No se ha podido guardar en este navegador.',
    planner: 'Planificador de cultivos y recursos', numbers: 'Usa los valores del juego. El cálculo toma el rendimiento que indiques.',
    target: 'Objetivo', stock: 'En inventario', batch: 'Rendimiento por lote', result: 'Faltan {missing} unidades · {batches} lotes',
    invalid: 'Usa números enteros y un rendimiento de al menos una unidad.',
    rates: 'Starsea Call', pending: 'Consulta el aviso oficial de probabilidades. La calculadora requiere una tabla verificable de la versión de lanzamiento.',
    neighbors: 'Vecinos documentados', yunguo: 'El perfil oficial presenta a Yunguo como cultivadora. Añade a tu colección los vecinos que conozcas.',
    source: 'Abrir fuente oficial',
  },
};

export function PlanetCenter({ locale }: { locale: Locale }) {
  const c = copy[locale];
  const raw = useSyncExternalStore(subscribe, snapshot, () => '[]');
  const items = readPlanetItems(raw);
  const [name, setName] = useState('');
  const [kind, setKind] = useState<PlanetItem['kind']>('daily');
  const [filter, setFilter] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [favorite, setFavorite] = useState(false);
  const [error, setError] = useState(false);
  const [numbers, setNumbers] = useState({ target: '', stock: '0', batch: '1' });
  const result = numbers.target && numbers.stock && numbers.batch
    ? planResources(Number(numbers.target), Number(numbers.stock), Number(numbers.batch)) : null;
  const visible = items.filter(item => (!filter || filter === item.kind) &&
    (!favorite || item.favorite) && (status === '' || item.done === (status === 'done')) && matchesPlanetItem(item, query, locale));
  function save(next: PlanetItem[]) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new Event(change));
      setError(false);
      return true;
    } catch { setError(true); return false; }
  }
  function update(id: string, change: Partial<Pick<PlanetItem, 'done' | 'favorite' | 'notes'>>) {
    save(items.map(item => item.id === id ? { ...item, ...change } : item));
  }
  return <div className="content-stack planet-center">
    <section className="panel">
      <h2>{c.collection}</h2><p>{c.local}</p>
      <form className="planet-fields" onSubmit={event => {
        event.preventDefault();
        const text = name.trim();
        if (!text || items.length >= 250) return;
        if (save([...items, { id: crypto.randomUUID(), name: text, kind, done: false, favorite: false }])) setName('');
      }}>
        <label>{c.name}<input required value={name} maxLength={100} onChange={event => setName(event.target.value)} /></label>
        <label>{c.category}<select value={kind} onChange={event => setKind(event.target.value as PlanetItem['kind'])}>
          {kinds.map((item, i) => <option key={item} value={item}>{c.types[i]}</option>)}
        </select></label>
        <button className="button primary" disabled={!name.trim() || items.length >= 250}>{c.add}</button>
      </form>
      <div className="planet-fields">
        <label>{c.search}<input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
        <label>{c.category}<select value={filter} onChange={event => setFilter(event.target.value)}>
          <option value="">{c.all}</option>{kinds.map((item, i) => <option key={item} value={item}>{c.types[i]}</option>)}
        </select></label>
        <label>{c.status}<select value={status} onChange={event => setStatus(event.target.value)}>
          <option value="">{c.all}</option><option value="open">{c.open}</option><option value="done">{c.done}</option>
        </select></label>
        <label className="planet-check"><input type="checkbox" checked={favorite} onChange={event => setFavorite(event.target.checked)} /> {c.favorites}</label>
      </div>
      {items.length > 0 && <label>{c.progress} <progress max={items.length} value={items.filter(item => item.done).length} /></label>}
      {error && <p role="alert">{c.error}</p>}
      <p role="status">{visible.length ? visible.filter(item => item.done).length + ' / ' + visible.length + ' · ' + c.done : c.empty}</p>
      <ul className="planet-items">{visible.map(item => <li key={item.id}>
        <label className="planet-check"><input type="checkbox" checked={item.done} onChange={event => update(item.id, {done:event.target.checked})} />
          <span>{item.name} <small>{c.types[kinds.indexOf(item.kind)]}</small></span></label>
        {item.kind !== 'daily' && <label>{c.notes}<input maxLength={240} value={item.notes ?? ''}
          onChange={event => update(item.id, { notes: event.target.value })} /></label>}
        <button className="button secondary" aria-label={c.favorites + ' · ' + item.name} aria-pressed={item.favorite}
          onClick={() => update(item.id, {favorite:!item.favorite})}>{item.favorite ? '★' : '☆'}</button>
        <button className="button secondary" aria-label={c.remove + ' · ' + item.name} onClick={() => save(items.filter(row => row.id !== item.id))}>{c.remove}</button>
      </li>)}</ul>
      {items.some(item => item.kind === 'daily' && item.done) && <button className="button secondary"
        onClick={() => save(items.map(item => item.kind === 'daily' ? { ...item, done:false } : item))}>{c.reset}</button>}
    </section>
    <section className="panel"><h2>{c.planner}</h2><p>{c.numbers}</p>
      <div className="planet-fields">{(['target','stock','batch'] as const).map(field => <label key={field}>{c[field]}
        <input type="number" min={field === 'batch' ? 1 : 0} step="1" value={numbers[field]}
          onChange={event => setNumbers({ ...numbers, [field]:event.target.value })} /></label>)}</div>
      {numbers.target && <output aria-live="polite">{result ? c.result.replace('{missing}', String(result.missing)).replace('{batches}', String(result.batches)) : c.invalid}</output>}
    </section>
    <section className="panel"><h2>{c.neighbors}</h2><p>{c.yunguo}</p><a href={petitLaunch.neighbors}>{c.source}</a></section>
    <section className="panel"><h2>{c.rates}</h2><p>{c.pending}</p><a href={petitLaunch.rates}>{c.source}</a></section>
  </div>;
}
