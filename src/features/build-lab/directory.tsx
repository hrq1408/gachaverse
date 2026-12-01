'use client';

import Link from 'next/link';
import { useState } from 'react';
import { characterPath, type BuildCharacter } from './catalog';

const dimensions = [
  ['game', 'Jogo'], ['rarity', 'Raridade'], ['attribute', 'Atributo'], ['specialty', 'Especialidade'],
] as const;

export function CharacterDirectory({ entries }: { entries: BuildCharacter[] }) {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>({});
  const normalized = query.trim().toLocaleLowerCase('pt-BR');
  const shown = entries.filter(row => row.name.toLocaleLowerCase('pt-BR').includes(normalized) &&
    dimensions.every(([key]) => !filters[key] || row[key] === filters[key]));
  return <section className="content-stack" aria-label="Personagens cadastrados">
    <div className="panel card-grid">
      <label>Buscar personagem <input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
      {dimensions.map(([key, name]) => <label key={key}>{name}{' '}
        <select value={filters[key] ?? ''} onChange={event => setFilters({ ...filters, [key]: event.target.value })}>
          <option value="">Todos</option>
          {[...new Set(entries.map(row => row[key]))].map(value => <option key={value} value={value}>{value === 'zenless-zone-zero' ? 'Zenless Zone Zero' : value}</option>)}
        </select>
      </label>)}
    </div>
    <p role="status">{shown.length} personagens encontrados</p>
    <ul className="card-grid">
      {shown.map(row => <li className="panel" key={row.game + '/' + row.id}>
        <h2><Link href={characterPath(row)}>{row.name}</Link></h2>
        <p>{row.rarity} · {row.attribute} · {row.specialty}</p>
        <p>{row.availability}</p>
      </li>)}
    </ul>
  </section>;
}
