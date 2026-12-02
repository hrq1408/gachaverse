'use client';

import Image from 'next/image';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useState, useSyncExternalStore } from 'react';
import { z } from 'zod';
import type { Locale } from '@/i18n/locales';
import { sheetCopy } from './planner-copy';
import { readLocal, subscribe, notify } from './planner-storage';
import styles from './planner.module.css';

const limit = 99999;
const quantity = z.number().int().min(0).max(limit);
const materialSchema = z.object({ id: z.string(), name: z.string().trim().min(1).max(100), owned: quantity, goal: quantity });
const materialsSchema = z.array(materialSchema);
type Material = z.infer<typeof materialSchema>;
type Counts = Pick<Material, 'owned' | 'goal'>;
const count = (value: number) => Math.min(limit, Math.max(0, Math.trunc(value) || 0));

function MaterialCard({ material, locale, onChange, onRemove }: {
  material: Counts & { name: string }; locale: Locale; onChange: (counts: Counts) => void; onRemove?: () => void;
}) {
  const c = sheetCopy[locale];
  const remaining = Math.max(0, material.goal - material.owned);
  return <article className={styles.material}>
    <header className={styles.row}><Image src="/images/materials/custom.webp" alt="" width={72} height={72} className={styles.itemImage} />
      <div><small>{c.manual}</small><h4>{material.name}</h4></div>
      {onRemove && <button type="button" className={styles.iconAction} aria-label={c.remove + ' · ' + material.name} onClick={onRemove}><Trash2 size={18}/></button>}
    </header>
    <div className={styles.quantities}>{(['goal','owned'] as const).map(field => {
      const label = field === 'goal' ? c.needed : c.owned;
      const change = (value: number) => onChange({ owned: material.owned, goal: material.goal, [field]: count(value) });
      return <div key={field}><label><span>{label}</span><input aria-label={label + ' · ' + material.name} type="number" inputMode="numeric" min={0} max={limit} value={material[field]} onChange={e=>change(Number(e.target.value))}/></label>
        <div className={styles.stepper}><button type="button" disabled={material[field] === 0} aria-label={[c.decrease,label,material.name].join(' · ')} onClick={()=>change(material[field]-1)}><Minus size={16}/></button>
        <button type="button" disabled={material[field] >= limit} aria-label={[c.increase,label,material.name].join(' · ')} onClick={()=>change(material[field]+1)}><Plus size={16}/></button></div>
      </div>;
    })}</div>
    <progress value={Math.min(material.goal,material.owned)} max={material.goal || 1} aria-label={c.tracked + ' · ' + material.name}/>
    <p aria-live="polite">{material.goal ? c.left + ' · ' + remaining : c.adjustGoal}</p>
  </article>;
}

export function FarmPlanner({ storageKey, counts, onChange, locale, onError }: {
  storageKey: string; counts: Counts; onChange: (n: Counts)=>void; locale: Locale; onError: ()=>void;
}) {
  const c = sheetCopy[locale];
  const [name, setName] = useState('');
  const raw = useSyncExternalStore(subscribe, ()=>readLocal(storageKey, '[]'), ()=>'[]');
  let materials: Material[] = [];
  try { materials = materialsSchema.parse(JSON.parse(raw)); } catch { /* Keep the existing primary plan available. */ }
  function write(next: Material[]) {
    try { localStorage.setItem(storageKey,JSON.stringify(next)); notify(); return true; }
    catch { onError(); return false; }
  }
  return <section className={styles.panel}><h3>{c.materials}</h3><p>{c.custom}</p>
    <div className={styles.cards}>
      <MaterialCard material={{ ...counts, name: c.material }} locale={locale} onChange={onChange}/>
      {materials.map(m=><MaterialCard key={m.id} material={m} locale={locale} onRemove={()=>write(materials.filter(item=>item.id !== m.id))}
        onChange={values=>write(materials.map(item=>item.id === m.id ? {...item,...values} : item))}/>)}
    </div>
    <form className={styles.form} onSubmit={event=>{
      event.preventDefault(); const clean = name.trim(); if (!clean) return;
      if (write([...materials,{id:crypto.randomUUID(),name:clean,goal:0,owned:0}])) setName('');
    }}><label>{c.materialName}<input type="text" maxLength={100} value={name} onChange={event=>setName(event.target.value)}/></label>
      <button className={styles.action} disabled={!name.trim()} type="submit"><Plus size={18}/>{c.add}</button></form>
  </section>;
}
