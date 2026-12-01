'use client';

import { useSyncExternalStore, useState } from 'react';
import { z } from 'zod';
import { completedDiscs, discSlots, emptyPlan, planNames, plans, planSchema, remainingMaterials, type BuildCharacter, type BuildPlan } from './catalog';

const empty = '{}';
const storageEvent = 'gachaverse-build-lab';
const progressSchema = z.object({ favorite: z.boolean(), plans: z.record(z.string(), planSchema) });
const initial = { favorite: false, plans: {} };

export function BuildWorkspace({ character }: { character: BuildCharacter }) {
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
      setShareStatus('O armazenamento local não está disponível.');
    }
  }

  function update(next: BuildPlan) {
    save({ ...progress, plans: { ...progress.plans, [mode]: next } });
  }

  return <section className="content-stack" aria-labelledby="build-workspace">
    <h2 id="build-workspace">Monte seu plano</h2>
    <div className="panel">
      <button type="button" className="button secondary" aria-pressed={progress.favorite}
        onClick={() => save({ ...progress, favorite: !progress.favorite })}>Favorito</button>{' '}
      <button type="button" className="button secondary" onClick={async () => {
        try {
          await navigator.clipboard.writeText(location.origin + location.pathname);
          setShareStatus('Link do personagem copiado.');
        } catch { setShareStatus('Copie o endereço da página para compartilhar.'); }
      }}>Copiar link público</button>
      <p role="status">{shareStatus}</p>
      <fieldset>
        <legend>Tipo de build</legend>
        {plans.map(id => <label className="block" key={id}>
          <input type="radio" name="build-plan" checked={mode === id} onChange={() => setMode(id)} /> {planNames[id]}
        </label>)}
      </fieldset>
      <p>{mode === 'premium' ? character.engine + ' é o equipamento anunciado.' :
        mode === 'economica' ? 'Reserve recursos até confirmar uma alternativa compatível na conta.' : 'Use este perfil para acompanhar seu próprio plano.'}</p>
      <label className="block"><input type="checkbox" checked={equipmentOnly} onChange={event => setEquipmentOnly(event.target.checked)} /> Mostrar só equipamentos pendentes</label>
      {(!equipmentOnly || !current.engine) && <label className="block">
        <input type="checkbox" checked={current.engine} onChange={event => update({ ...current, engine: event.target.checked })} /> Equipamento do plano adquirido
      </label>}
      <fieldset>
        <legend>Discos preparados</legend>
        <div className="card-grid">
          {discSlots.map((slot, index) => (!equipmentOnly || !current.discs[index]) && <label key={slot}>
            <input type="checkbox" checked={current.discs[index]} onChange={event => {
              const checked = event.target.checked;
              update({ ...current, discs: current.discs.map((value, position) => position === index ? checked : value) });
            }} /> Slot {slot}
          </label>)}
        </div>
      </fieldset>
      <p><progress value={completedDiscs(current)} max={6} aria-label="Discos preparados" /> {completedDiscs(current)} de 6 discos preparados</p>
    </div>
    <section className="panel">
      <h3>Farm Planner</h3>
      <p>Informe a meta e o saldo do material que está acompanhando. As quantidades são suas.</p>
      <label className="block">Meta <input type="number" min={0} max={99999} value={current.goal} onChange={event => update({ ...current, goal: count(event.target.value) })} /></label>
      <label className="block">Materiais obtidos <input type="number" min={0} max={99999} value={current.owned} onChange={event => update({ ...current, owned: count(event.target.value) })} /></label>
      <p role="status">Restam {remainingMaterials(current)} unidades.</p>
    </section>
    <section className="panel">
      <h3>Comparador de builds</h3>
      <label>Comparar {planNames[mode]} com <select value={other} onChange={event => {
        const selected = plans.find(id => id === event.target.value);
        if (selected) setOther(selected);
      }}>{plans.map(id => <option key={id} value={id}>{planNames[id]}</option>)}</select></label>
      <div className="card-grid">
        {[{ id: mode, plan: current }, { id: other, plan: comparison }].map(({ id, plan }, index) =>
          <div key={index}><h4>{planNames[id]}</h4><p>{id === 'premium' ? character.engine : 'Equipamento do jogador'}</p>
            <p>{completedDiscs(plan)} discos · {remainingMaterials(plan)} unidades restantes</p></div>)}
      </div>
      <p>Diferença de discos (principal menos comparação): {completedDiscs(current) - completedDiscs(comparison)}.</p>
      <p>O custo efetivo, os atributos e a prioridade de habilidades aguardam verificação no jogo.</p>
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
