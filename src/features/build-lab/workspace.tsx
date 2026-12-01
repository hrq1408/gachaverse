'use client';

import { useSyncExternalStore, useState } from 'react';
import { z } from 'zod';
import { completedDiscs, discSlots, emptyPlan, characterPath, plans, planSchema, remainingMaterials, type BuildCharacter, type BuildPlan } from './catalog';

import type { Locale } from '@/i18n/locales';
import { metaCopy } from './copy';
import { saveMetaImage } from './share-image';

const empty = '{}';
const storageEvent = 'gachaverse-build-lab';
const progressSchema = z.object({ favorite: z.boolean(), plans: z.record(z.string(), planSchema) });
const initial = { favorite: false, plans: {} };

export function BuildWorkspace({ character, locale = 'pt-BR' }: { character: BuildCharacter; locale?: Locale }) {
  const c = metaCopy[locale];
  const planNames = { economica: c.budget, premium: c.premium, personalizada: c.custom };
  const key = 'gachaverse:build-lab:v1:' + character.game + ':' + character.id;
  const [mode, setMode] = useState<(typeof plans)[number]>('economica');
  const [other, setOther] = useState<(typeof plans)[number]>('premium');
  const [equipmentOnly, setEquipmentOnly] = useState(false);
  const [shareStatus, setShareStatus] = useState('');
  const snapshot = useSyncExternalStore(subscribe, () => readLocal(key), () => empty);
  const progress = safeProgress(snapshot);
  const current = progress.plans[mode] ?? emptyPlan();
  const comparison = progress.plans[other] ?? emptyPlan();

  function save(next: typeof progress) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new Event(storageEvent));
    } catch {
      setShareStatus(c.storage);
    }
  }

  function update(next: BuildPlan) {
    save({ ...progress, plans: { ...progress.plans, [mode]: next } });
  }

  return <section className="content-stack build-workspace" aria-labelledby="build-workspace">
    <h2 id="build-workspace">{c.workspace}</h2>
    <div className="panel">
      <button type="button" className="button secondary" aria-pressed={progress.favorite}
        onClick={() => save({ ...progress, favorite: !progress.favorite })}>{c.favorite}</button>{' '}
      <button type="button" className="button secondary" onClick={async () => {
        try {
          await navigator.clipboard.writeText(location.origin + characterPath(character));
          setShareStatus(c.copied);
        } catch { setShareStatus(c.fallback); }
      }}>{c.link}</button>
      <button type="button" className="button secondary" onClick={() => {
        void saveMetaImage(character.name, [planNames[mode], c.stats + ': ' + character.engine, c.discs + ': ' + completedDiscs(current) + '/6'])
          .catch(() => setShareStatus(c.shareFailed));
      }}>{c.png}</button>
      <p role="status">{shareStatus}</p>
      <fieldset>
        <legend>{c.mode}</legend>
        {plans.map(id => <label className="block" key={id}>
          <input type="radio" name="build-plan" checked={mode === id} onChange={() => setMode(id)} /> {planNames[id]}
        </label>)}
      </fieldset>
      <p>{mode === 'premium' ? c.stats + ': ' + character.engine :
        mode === 'economica' ? c.budgetNote : c.customNote}</p>
      <label className="block"><input type="checkbox" checked={equipmentOnly} onChange={event => setEquipmentOnly(event.target.checked)} /> {c.only}</label>
      {(!equipmentOnly || !current.engine) && <label className="block">
        <input type="checkbox" checked={current.engine} onChange={event => update({ ...current, engine: event.target.checked })} /> {c.acquired}
      </label>}
      <fieldset>
        <legend>{c.discs}</legend>
        <div className="card-grid">
          {discSlots.map((slot, index) => (!equipmentOnly || !current.discs[index]) && <label key={slot}>
            <input type="checkbox" checked={current.discs[index]} onChange={event => {
              const checked = event.target.checked;
              update({ ...current, discs: current.discs.map((value, position) => position === index ? checked : value) });
            }} /> {c.slot} {slot}
          </label>)}
        </div>
      </fieldset>
      <p><progress value={completedDiscs(current)} max={6} aria-label={c.discs} /> {c.discs}: {completedDiscs(current)}/6</p>
    </div>
    <section className="panel">
      <h3>{c.farm}</h3>
      <p>{c.quantities}</p>
      <label className="block">{c.goal} <input type="number" min={0} max={99999} value={current.goal} onChange={event => update({ ...current, goal: count(event.target.value) })} /></label>
      <label className="block">{c.owned} <input type="number" min={0} max={99999} value={current.owned} onChange={event => update({ ...current, owned: count(event.target.value) })} /></label>
      <p role="status">{c.remaining}: {remainingMaterials(current)}</p>
    </section>
    <section className="panel">
      <h3>{c.compare}</h3>
      <label>{planNames[mode]} · {c.versus} <select value={other} onChange={event => {
        const selected = plans.find(id => id === event.target.value);
        if (selected) setOther(selected);
      }}>{plans.map(id => <option key={id} value={id}>{planNames[id]}</option>)}</select></label>
      <div className="card-grid">
        {[{ id: mode, plan: current }, { id: other, plan: comparison }].map(({ id, plan }, index) =>
          <div key={index}><h4>{planNames[id]}</h4><p>{id === 'premium' ? character.engine : c.ownEquipment}</p>
            <p>{c.discs}: {completedDiscs(plan)} · {c.remaining}: {remainingMaterials(plan)}</p></div>)}
      </div>
      <p>{c.difference}: {completedDiscs(current) - completedDiscs(comparison)}.</p>
      <p>{c.unknown}</p>
    </section>
  </section>;
}

function subscribe(listener: () => void) {
  window.addEventListener('storage', listener);
  window.addEventListener(storageEvent, listener);
  return () => {
    window.removeEventListener('storage', listener);
    window.removeEventListener(storageEvent, listener);
  };
}

function readLocal(key: string) {
  try { return localStorage.getItem(key) ?? empty; }
  catch { return empty; }
}

function safeProgress(raw: string): z.infer<typeof progressSchema> {
  try {
    const progress = progressSchema.safeParse(JSON.parse(raw));
    return progress.success ? progress.data : initial;
  } catch { return initial; }
}

const count = (value: string) => Math.min(99999, Math.max(0, Math.trunc(Number(value)) || 0));
