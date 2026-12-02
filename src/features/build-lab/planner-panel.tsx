'use client';

import { useState } from 'react';
import type { Locale } from '@/i18n/locales';
import { buildCharacters } from './catalog';
import { metaRoster, type MetaGame } from './meta';
import { sheetCopy, sheetName } from './planner-copy';
import { BuildWorkspace } from './workspace';
import { CharacterPortrait } from './character-portrait';
import styles from './planner.module.css';

export function PlannerPanel({ game, locale, section }: { game: MetaGame; locale: Locale; section: 'builds'|'materials' }) {
  const s = sheetCopy[locale];
  const candidates = buildCharacters.filter(row=>row.game === game);
  const [selected, setSelected] = useState(() => typeof window === 'undefined'
    ? '' : new URLSearchParams(window.location.search).get('character') ?? '');
  const character = candidates.find(row=>row.id === selected) ?? candidates[0];
  if (!character) return <div className={styles.panel}><p>{s.empty}</p><a href={'#characters/' + game}>{s.roster}</a></div>;
  return <div className={styles.workspace}>
    <fieldset className={styles.mode}><legend>{s.select}</legend><div>{candidates.map(row=>{
      const member = metaRoster.find(entry=>entry.game===game && entry.id===row.id);
      return <button type="button" key={row.id} className={styles.picker} aria-pressed={character.id===row.id} onClick={()=>setSelected(row.id)}>
        {member && <CharacterPortrait row={member} locale={locale} className={styles.pickerPortrait} compact />}{sheetName(row.id,row.name,locale)}</button>;
    })}</div></fieldset>
    <BuildWorkspace key={character.id} character={character} locale={locale} view={section}/>
  </div>;
}
