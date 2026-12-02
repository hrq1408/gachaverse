'use client';

import Image from 'next/image';
import { Check, CircleDollarSign, Download, Gem, Heart, Link2, Settings2, ShieldCheck } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';
import { z } from 'zod';
import type { Locale } from '@/i18n/locales';
import { completedDiscs, discSlots, emptyPlan, characterPath, plans, planSchema, remainingMaterials, type BuildCharacter, type BuildPlan } from './catalog';
import { metaCopy } from './copy';
import { metaRoster } from './meta';
import { CharacterPortrait } from './character-portrait';
import { sheetCopy, sheetName } from './planner-copy';
import { FarmPlanner } from './farm';
import { ProfileHelp } from './profile-help';
import { notify, readLocal, subscribe } from './planner-storage';
import { saveMetaImage } from './share-image';
import styles from './planner.module.css';

const progressSchema = z.object({ favorite: z.boolean(), plans: z.record(z.string(), planSchema) });
function safeProgress(raw: string): z.infer<typeof progressSchema> {
  try { return progressSchema.parse(JSON.parse(raw)); } catch { return {favorite:false,plans:{}}; }
}

export function BuildWorkspace({ character, locale = 'pt-BR', view }: { character: BuildCharacter; locale?: Locale; view?: 'builds'|'materials' }) {
  const c = metaCopy[locale];
  const s = sheetCopy[locale];
  const name = sheetName(character.id, character.name, locale);
  const roster = metaRoster.find(row=>row.id === character.id && row.game === character.game);
  const attribute = roster?.element?.[locale] ?? character.attribute;
  const planNames = { economica: c.budget, premium: c.premium, personalizada: c.custom };
  const icons = {economica:CircleDollarSign,premium:Gem,personalizada:Settings2};
  const key = 'gachaverse:build-lab:v1:' + character.game + ':' + character.id;
  const [mode, setMode] = useState<(typeof plans)[number]>('economica');
  const [other, setOther] = useState<(typeof plans)[number]>('premium');
  const [equipmentOnly, setEquipmentOnly] = useState(false);
  const [status, setStatus] = useState('');
  const raw = useSyncExternalStore(subscribe, ()=>readLocal(key), ()=>'{}');
  const progress = safeProgress(raw);
  const current = progress.plans[mode] ?? emptyPlan();
  const comparison = progress.plans[other] ?? emptyPlan();
  function save(next: typeof progress) {
    try { localStorage.setItem(key,JSON.stringify(next)); notify(); }
    catch { setStatus(c.storage); }
  }
  function update(next: BuildPlan) { save({...progress,plans:{...progress.plans,[mode]:next}}); }
  const ready = completedDiscs(current) + Number(current.engine);
  return <section className={styles.workspace} aria-label={c.workspace}>
    <header className={styles.profile}>
      {roster && <CharacterPortrait row={roster} locale={locale} className={styles.portrait} compact />}
      <div><small>Zenless Zone Zero · {character.version}</small><h2>{name}</h2>
        <ul className={styles.tags}>{[s.rarity + ' ' +character.rarity,attribute,roster?.role?.[locale] ?? character.specialty].map(tag=><li key={tag}>{tag}</li>)}</ul>
        <p>{s.descriptor}</p></div>
    </header>
    <div className={styles.details}><ProfileHelp locale={locale} character={character.id} sourceLabel={c.source}
      source={character.id === 'robin' ? 'https://zenless.hoyoverse.com/en-us/news/167532' : 'https://zenless.hoyoverse.com/m/en-us/news/167503'} /></div>
    <nav className={styles.buttons} aria-label={c.workspace}>
      <button type="button" className={styles.action} aria-pressed={progress.favorite} onClick={()=>save({...progress,favorite:!progress.favorite})}><Heart size={18} fill={progress.favorite?'currentColor':'none'}/>{c.favorite}</button>
      <button type="button" className={styles.action} onClick={async()=>{
        try { await navigator.clipboard.writeText(location.origin + (locale === 'pt-BR' ? characterPath(character) : location.pathname + '?character=' + encodeURIComponent(character.id) + '#builds')); setStatus(c.copied); }
        catch { setStatus(c.fallback); }
      }}><Link2 size={18}/>{c.link}</button>
      <button type="button" className={styles.action} onClick={()=>void saveMetaImage(name,[planNames[mode],c.stats+' · '+character.engine,c.discs+' · '+completedDiscs(current)+'/6']).catch(()=>setStatus(c.shareFailed))}><Download size={18}/>{c.png}</button>
    </nav>
    {status && <p role="status">{status}</p>}
    <fieldset className={styles.mode}><legend>{c.mode}</legend><div>{plans.map(id=>{
      const Icon=icons[id];
      return <button key={id} type="button" aria-pressed={id===mode} className={styles.modeButton} onClick={()=>{if(id===other)setOther(mode);setMode(id);}}><Icon size={19}/>{planNames[id]}</button>;
    })}</div></fieldset>
    {view !== 'materials' && <>
      <section className={styles.panel}><div className={styles.heading}><div><small>{s.manual}</small><h3>{s.tracked}</h3></div><strong>{ready}/7</strong></div>
        <progress value={ready} max={7} aria-label={s.tracked}/><p>{mode === 'premium' ? s.announce : mode === 'economica' ? c.budgetNote : c.customNote}</p>
        <label className={styles.check}><input type="checkbox" checked={equipmentOnly} onChange={e=>setEquipmentOnly(e.target.checked)}/>{c.only}</label>
        <div className={styles.equipment}>
          <Image className={styles.itemImage} src="/images/equipment/engine.webp" alt="" width={96} height={96}/>
          <div><small>{s.reference}</small><h4>{character.engine}</h4><a href={character.sources[0]}>{c.source}</a></div>
        </div>
        {(!equipmentOnly || !current.engine) && <label className={styles.check}><input type="checkbox" checked={current.engine} onChange={e=>update({...current,engine:e.target.checked})}/>{c.acquired}</label>}
        <h4>{s.discs}</h4><div className={styles.slots}>
          {discSlots.map((slot,i)=>(!equipmentOnly || !current.discs[i]) && <button type="button" className={styles.disc} key={slot} aria-pressed={current.discs[i]} onClick={()=>update({...current,discs:current.discs.map((v,index)=>i===index?!v:v)})}>
            {current.discs[i] ? <Check size={24}/> : <Image src="/images/equipment/disc.webp" alt="" width={28} height={28}/>}<b>{c.slot} {slot}</b><small>{current.discs[i]?s.ready:s.missing}</small></button>)}
        </div>
      </section>
      <section className={styles.details}>{[[s.alternative,s.altNote],[s.skill,s.review],[s.attributes,s.attributeNote]].map(([title,detail])=><details key={title}>
        <summary>{title}</summary><p><strong>{s.pending}.</strong> {detail}</p></details>)}</section>
      <section className={styles.panel}><h3>{c.compare}</h3><label className={styles.field}>{c.versus}
        <select value={other} onChange={e=>{const id=plans.find(x=>x===e.target.value);if(id)setOther(id);}}>{plans.filter(id=>id!==mode).map(id=><option key={id} value={id}>{planNames[id]}</option>)}</select></label>
        <div className={styles.cards}>{[{id:mode,plan:current},{id:other,plan:comparison}].map(({id,plan})=><div key={id} className={styles.material}><h4>{planNames[id]}</h4><p>{id==='premium'?character.engine:c.ownEquipment}</p>
          <p>{c.discs} · {completedDiscs(plan)}/6</p><p>{s.material} · {remainingMaterials(plan)} {s.left.toLocaleLowerCase(locale)}</p></div>)}</div>
        <p>{c.difference} · {completedDiscs(current)-completedDiscs(comparison)}</p>
      </section>
      <details className={styles.history}><summary><ShieldCheck size={18}/>{s.history}</summary><p><time dateTime={character.reviewedOn}>{character.reviewedOn}</time> · {character.version} · {character.engine}</p><a href={character.sources[0]}>{c.source}</a></details>
    </>}
    {view !== 'builds' && <FarmPlanner key={key+mode} storageKey={key+':'+mode+':materials:v1'} counts={current} onChange={values=>update({...current,...values})} locale={locale} onError={()=>setStatus(c.storage)}/>}
  </section>;
}
