'use client';

import { useState } from 'react';
import { games } from '@/content/catalog';
import type { Locale } from '@/i18n/locales';
import { buildCharacters } from './catalog';
import { metaRoster, teamEvidence, teamSize, type MetaGame } from './meta';
import { metaCopy } from './copy';
import { saveMetaImage } from './share-image';
import { BuildWorkspace } from './workspace';

export function TeamBuilder({ locale }: { locale: Locale }) {
  const c = metaCopy[locale];
  const [game, setGame] = useState<MetaGame>('zenless-zone-zero');
  const [query, setQuery] = useState('');
  const [slots, setSlots] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const roster = metaRoster.filter(row => row.game === game);
  const normalized = query.trim().toLocaleLowerCase(locale);
  const evidence = teamEvidence.filter(row => row.game === game && row.characters.every(id => slots.includes(id)));
  const selected = slots.flatMap(id => roster.filter(row => row.id === id));
  return <section className="panel content-stack" aria-labelledby="team-title">
    <h2 id="team-title">{c.team}</h2>
    <div className="card-grid">
      <label>{c.game}{' '}<select value={game} onChange={event => {
        const next = games.find(row => row.slug === event.target.value);
        if (!next) return;
        setGame(next.slug);
        setSlots([]);
        setQuery('');
      }}>{games.map(row => <option value={row.slug} key={row.slug}>{row.name}</option>)}</select></label>
      <label>{c.filter}{' '}<input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label>
    </div>
    <div className="card-grid">
      {Array.from({ length: teamSize[game] }, (_, i) => <label className="panel" key={i}>{c.slot} {i + 1}{' '}
        <select value={slots[i] ?? ''} onChange={event => {
          const next = Array.from({ length: teamSize[game] }, (_, index) => index === i ? event.target.value : slots[index] ?? '');
          setSlots(next);
        }}>
          <option value="">{c.choose}</option>
          {roster.filter(row => row.id === slots[i] || (!slots.includes(row.id) &&
            (row.name + ' ' + row.role[locale]).toLocaleLowerCase(locale).includes(normalized)))
            .map(row => <option value={row.id} key={row.id}>{row.name} · {row.role[locale]}</option>)}
        </select>
      </label>)}
    </div>
    {evidence.length ? evidence.map(row => <p key={row.source}>{row.text[locale]} <a href={row.source}>{c.source}</a>.</p>) : <p>{c.empty}</p>}
    <div><button type="button" className="button secondary" disabled={!selected.length} onClick={() => {
      setMessage('');
      void saveMetaImage(c.team, [games.find(row => row.slug === game)!.name, ...selected.map(row => row.name + ' · ' + row.role[locale])])
        .catch(() => setMessage(c.shareFailed));
    }}>{c.png}</button></div>
    <p role="status">{message}</p>
  </section>;
}

export function BuildPicker({ locale }: { locale: Locale }) {
  const c = metaCopy[locale];
  const [id, setId] = useState(buildCharacters[0].id);
  const character = buildCharacters.find(row => row.id === id) ?? buildCharacters[0];
  return <section className="content-stack">
    <label>{c.choose}{' '}<select value={id} onChange={event => setId(event.target.value)}>
      {buildCharacters.map(row => <option key={row.id} value={row.id}>{locale === 'en' && row.id === 'sunbringer' ? 'Sunbringer' : row.name}</option>)}
    </select></label>
    <BuildWorkspace key={character.id} character={character} locale={locale} />
  </section>;
}
