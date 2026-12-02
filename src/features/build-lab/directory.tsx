'use client';

import Link from 'next/link';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import type { Locale } from '@/i18n/locales';
import { characterPath, type BuildCharacter } from './catalog';
import { metaRoster } from './meta';
import { CharacterPortrait } from './character-portrait';
import { sheetCopy, sheetName } from './planner-copy';
import styles from './planner.module.css';

const normalized = (text: string) => text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
const facets = ['rarity','element','role'] as const;

export function CharacterDirectory({ entries, locale = 'pt-BR' }: { entries: BuildCharacter[]; locale?: Locale }) {
  const c = sheetCopy[locale];
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<Record<string,string>>({});
  const rows = entries.map(row=>{
    const member=metaRoster.find(entry=>entry.game===row.game && entry.id===row.id);
    return {row, member, name:sheetName(row.id,row.name,locale), rarity:row.rarity, element:row.attribute, role:member?.role?.[locale] ?? row.specialty};
  });
  const filtered=rows.filter(item=>normalized([item.row.id,item.row.name,item.name,item.role].join(' ')).includes(normalized(query)) &&
    facets.every(key=>!filters[key] || item[key] === filters[key]));
  return <section className={styles.workspace} aria-label={c.roster}>
    <div className={styles.panel}><div className={styles.filters}><label className={styles.field}><span><Search size={16}/> {c.search}</span>
      <input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label>
      {facets.map(key=>{const choices=[...new Set(rows.map(row=>row[key]))]; return choices.length > 1 && <label className={styles.field} key={key}>{c[key]}
        <select value={filters[key]??''} onChange={e=>setFilters({...filters,[key]:e.target.value})}><option value="">{c.all}</option>
          {choices.map(value=><option key={value} value={value}>{value}</option>)}</select></label>;})}
      <button type="button" className={styles.action} onClick={()=>{setQuery(''); setFilters({});}}><SlidersHorizontal size={16}/>{c.clear}</button>
    </div></div>
    <p role="status">{c.results} · {filtered.length}</p>
    {filtered.length === 0 && <p>{c.noMatches}</p>}
    <div className={styles.cards}>{filtered.map(({row,member,name,role,element,rarity})=><Link className={styles.directoryCard} key={row.id} href={characterPath(row)}>
      {member && <CharacterPortrait row={member} locale={locale} className={styles.directoryPortrait} compact />}
      <div><small>{c.rarity} {rarity}</small><h2>{name}</h2><p>{element} · {role}</p><span>{c.full}</span></div></Link>)}</div>
  </section>;
}
