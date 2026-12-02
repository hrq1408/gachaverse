'use client';

import { useId, useState, useSyncExternalStore } from 'react';
import type { Locale } from '@/i18n/locales';
import { games } from '@/content/catalog';
import { buildCharacters } from './catalog';
import { metaCopy } from './copy';
import { metaRoster, type MetaGame } from './meta';
import { findPortrait } from './portraits';
import { PortraitImage } from './portrait-image';
import { parseCollection, serializeCollection, type Collection } from './collection';
import { CollectionPanel, TeamInsights } from './team-insights';
import { saveMetaImage } from './share-image';
import { teamText } from './team-copy';
import { displayedName, matchesCharacter, placeMember, readSlots, variantGroup, type RosterMember } from './team-model';
import styles from './team.module.css';

const sync = 'gachaverse-build-lab';
function subscribe(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(sync, callback);
  return () => { window.removeEventListener('storage', callback); window.removeEventListener(sync, callback); };
}
function read(key: string) {
  try { return localStorage.getItem(key) ?? ''; } catch { return ''; }
}
const favoriteKey = (row: RosterMember) => 'gachaverse:build-lab:v1:' + row.game + ':' + row.id;
function isFavorite(row: RosterMember) {
  try { return JSON.parse(read(favoriteKey(row)) || '{}')?.favorite === true; } catch { return false; }
}
function Portrait({ row, placeholder, small = false }: { row: RosterMember; placeholder: string; small?: boolean }) {
  return <span className={small ? styles.thumbnail : styles.portrait}>
    <PortraitImage src={row.portrait} size={320} fallback={<span className={styles.placeholder}><b aria-hidden="true">{row.name.slice(0, 2)}</b>{!small && <small>{placeholder}</small>}</span>} />
  </span>;
}
function labels(row: RosterMember, locale: Locale) {
  return [...new Set([row.element?.[locale], row.classification?.[locale], row.role?.[locale]].filter(Boolean))].join(' · ');
}

export function TeamBuilder({ locale, game = 'zenless-zone-zero', mode = 'team' }: { locale: Locale; game?: MetaGame; mode?: 'team' | 'characters' }) {
  return <TeamEditor key={game + mode} game={game} locale={locale} mode={mode} />;
}
function TeamEditor({ locale, game, mode }: { locale: Locale; game: MetaGame; mode: 'team' | 'characters' }) {
  const t = teamText[locale];
  const c = metaCopy[locale];
  const catalogId = useId();
  const key = 'gachaverse:meta-team:v1:' + game;
  const collectionKey = 'gachaverse:meta-collection:v1:' + game;
  const roster = metaRoster.filter(row => row.game === game && (mode !== 'team' || row.availability === 'released'));
  const raw = useSyncExternalStore(subscribe, () => read(key), () => '');
  const collectionRaw = useSyncExternalStore(subscribe, () => read(collectionKey), () => '');
  let collection: Collection = {};
  try { if (collectionRaw) collection = parseCollection(collectionRaw, game); } catch { /* Retain the stored copy for recovery. */ }
  const favorites = useSyncExternalStore(subscribe, () => roster.filter(isFavorite).map(row => row.id).join('/'), () => '').split('/');
  const [localSlots, setLocalSlots] = useState<string[] | null>(null);
  const slots = localSlots ?? readSlots(raw, game);
  const [active, setActive] = useState<number | null>(null);
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({ element: '', role: '', rarity: '' });
  const [starred, setStarred] = useState(false);
  const [owned, setOwned] = useState(false);
  const [limit, setLimit] = useState(24);
  const [notice, setNotice] = useState('');
  const isTeam = mode === 'team';
  const selected = slots.map(id => roster.find(row => row.id === id));
  const count = selected.filter(Boolean).length;
  const target = active ?? slots.indexOf('');
  const fields = ['element', 'rarity', 'role'] as const;
  const value = (row: RosterMember, field: typeof fields[number]) => field === 'rarity' ? row.rarity : row[field]?.[locale];
  const shown = roster.filter(row => matchesCharacter(row, query) && (!starred || favorites.includes(row.id)) && (!owned || collection[row.id]) &&
    fields.every(field => !filters[field] || value(row, field) === filters[field]));
  function saveCollection(next: Collection) {
    try {
      localStorage.setItem(collectionKey, serializeCollection(game, next));
      window.dispatchEvent(new Event(sync));
    } catch { setNotice(t.storage); }
  }
  function save(next: string[], message: string) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setLocalSlots(null);
      window.dispatchEvent(new Event(sync));
      setNotice(message);
    } catch { setLocalSlots(next); setNotice(t.storage); }
  }
  function favorite(row: RosterMember) {
    try {
      const state = JSON.parse(read(favoriteKey(row)) || '{"plans":{}}');
      localStorage.setItem(favoriteKey(row), JSON.stringify({ ...state, favorite: !favorites.includes(row.id) }));
      window.dispatchEvent(new Event(sync));
    } catch { setNotice(t.storage); }
  }
  function selectPosition(index: number) {
    setActive(index);
    document.getElementById(catalogId)?.focus();
  }
  return <section className={styles.editor} data-team-editor={mode} aria-label={isTeam ? t.selection : t.results}>
    {isTeam && <div className={styles.formation}>
      <div className={styles.sectionTitle}><h3>{t.selection}</h3><span>{count} / {slots.length}</span></div>
      <ol className={styles.slots}>{selected.map((row, i) => <li key={i} data-active={target === i}>
        <div className={styles.slotLabel}>{t.position} {i + 1}{target === i && <strong>{t.selected}</strong>}</div>
        {row ? <>
          <div className={styles.identity}><Portrait key={row.id} row={row} placeholder={t.placeholderArt} small /><div><b>{displayedName(row, locale)}</b><small>{labels(row, locale)}</small></div></div>
          <div className={styles.actions}><button onClick={() => selectPosition(i)} aria-label={t.replace + ' ' + displayedName(row, locale)}>{t.replace}</button>
            <button onClick={() => { save(slots.map((id, index) => index === i ? '' : id), t.removed); setActive(i); }} aria-label={t.remove + ' ' + displayedName(row, locale)}>{t.remove}</button></div>
        </> : <button className={styles.emptySlot} onClick={() => selectPosition(i)} aria-label={t.open + ' · ' + t.position + ' ' + (i + 1)}><span aria-hidden="true">＋</span>{t.open}</button>}
      </li>)}</ol>
      <div className={styles.actions}>
        <button className={styles.primary} disabled={!count} onClick={() => save(slots, t.saved)}>{t.save}</button>
        <button disabled={!count} onClick={() => { void saveMetaImage(t.title, [games.find(row => row.slug === game)!.name, ...selected.flatMap(row => row ? [displayedName(row, locale) + ' · ' + labels(row, locale)] : [])]).catch(() => setNotice(c.shareFailed)); }}>{t.PNG}</button>
        <button disabled={!count} onClick={() => { save(slots.map(() => ''), t.cleared); setActive(null); }}>{t.clear}</button>
      </div>
    </div>}
    {isTeam && <TeamInsights game={game} locale={locale} slots={slots} roster={roster} collection={collection} apply={next => save(next, t.saved)} />}
    <CollectionPanel game={game} locale={locale} roster={roster} entries={collection} save={saveCollection} ownedOnly={owned} toggle={() => setOwned(!owned)} />
    <div className={styles.catalog}>
      {isTeam && <h3>{t.roster}</h3>}
      <div className={styles.filters}>
        <label>{t.search}<input id={catalogId} type="search" value={query} placeholder={t.placeholder} onChange={event => setQuery(event.target.value)} /></label>
        {fields.map(field => {
          const options = [...new Set(roster.flatMap(row => value(row, field) ?? []))].sort((a, b) => a.localeCompare(b, locale));
          return options.length > 0 && <label key={field}>{t[field]}<select value={filters[field]} onChange={event => setFilters({ ...filters, [field]: event.target.value })}>
            <option value="">{t.all}</option>{options.map(option => <option key={option}>{option}</option>)}</select></label>;
        })}
      </div>
      <div className={styles.toolbar}><div className={styles.actions}><button aria-pressed={starred} onClick={() => setStarred(!starred)}><span aria-hidden="true">★ </span>{t.favorites}</button>
        <button onClick={() => { setQuery(''); setFilters({ element: '', role: '', rarity: '' }); setStarred(false); }}>{t.reset}</button></div>
        <span role="status">{t.results} · <b>{shown.length}</b> / {roster.length}</span></div>
      {isTeam && !slots.includes('') && active === null && <p>{t.full}</p>}
      {shown.length ? <ul className={styles.cards}>{shown.slice(0, limit).map(row => {
        const name = displayedName(row, locale);
        const included = slots.includes(row.id);
        const favoriteOn = favorites.includes(row.id);
        const profile = buildCharacters.some(character => character.game === row.game && character.id === row.id);
        const art = findPortrait(row.game, row.id);
        return <li key={row.id} className={styles.card}>
          <div className={styles.art}><Portrait row={row} placeholder={t.placeholderArt} />
            {row.rarity && <span className={styles.rarity}>{row.rarity}</span>}
            <button className={styles.star} aria-label={t.star + ' · ' + name} aria-pressed={favoriteOn} onClick={() => favorite(row)}>{favoriteOn ? '★' : '☆'}</button></div>
          <div className={styles.details}><small>{profile ? t.guide : t.catalogOnly}</small>
            <h4>{name}</h4><p>{labels(row, locale)}</p>
            {art?.kind === 'editorial' && <small>{art.credit}</small>}
            {row.availability !== 'released' && <p>{row.availability === 'announced' ? t.announced : t.unavailable}</p>}
            {isTeam && <button disabled={included || target < 0 || slots.some((id, index) =>
              index !== target && id && variantGroup(id) === variantGroup(row.id))} onClick={() => {
              const next = placeMember(slots, row.id, active);
              if (next !== slots) { save(next, name + ' · ' + t.added + ' ' + (target + 1)); setActive(null); }
            }} aria-label={(included ? t.chosen : t.add) + ' · ' + name}>{included ? '✓ ' + t.chosen : '+ ' + t.add}</button>}
            {!isTeam && <a href={row.source}>{t.source}</a>}
            {row.availability === 'released' && <button aria-pressed={Boolean(collection[row.id])} onClick={() => {
              const next = { ...collection };
              if (next[row.id]) delete next[row.id];
              else next[row.id] = { level: 1, upgrades: 0 };
              saveCollection(next);
            }}>{t.owned}</button>}
          </div>
        </li>;
      })}</ul> : <p className={styles.noResults}>{t.none}</p>}
      {shown.length > limit && <button className={styles.inlineAction} onClick={() => setLimit(limit + 24)}>{t.more}</button>}
      <small className={styles.credit}>{t.art}</small>
    </div>
    <span role="status" className={styles.notice}>{notice}</span>
  </section>;
}
