'use client';

import { useId, useState, useSyncExternalStore } from 'react';
import type { Locale } from '@/i18n/locales';
import { silverPalaceBanners, silverPalaceGuarantee, silverPalaceRatesSource, type SilverBanner } from '@/content/silver-palace';

import { restoreSilverPlans, type SilverPlan } from '../domain/silver-storage';

const storageKey = 'gachaverse:pity:v1:silver-palace';
const storageChange = storageKey + ':change';
const initialSnapshot = () => '{}';
let memoryOnly: string | undefined;

function readPlans() {
  if (memoryOnly !== undefined) return memoryOnly;
  try { return localStorage.getItem(storageKey) ?? initialSnapshot(); } catch { return initialSnapshot(); }
}

function subscribe(listener: () => void) {
  function refresh(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) listener();
  }
  window.addEventListener('storage', refresh);
  window.addEventListener(storageChange, listener);
  return () => {
    window.removeEventListener('storage', refresh);
    window.removeEventListener(storageChange, listener);
  };
}

function savePlan(banner: SilverBanner, plan: SilverPlan) {
  const saved = JSON.stringify({ ...restoreSilverPlans(readPlans()), [banner]: plan });
  try { localStorage.setItem(storageKey, saved); memoryOnly = undefined; }
  catch { memoryOnly = saved; }
  window.dispatchEvent(new Event(storageChange));
}

const copy = {
  'pt-BR': {
    title: 'Calculadora de pity de Silver Palace', character: 'Personagem limitado', motive: 'Motive limitado',
    banner: 'Categoria', pity: 'Pity atual', available: 'Tentativas disponíveis', remaining: 'Até a garantia',
    shortage: 'Tentativas que faltam na reserva', base: 'Taxa base', total: 'Taxa consolidada com garantia',
    rules: 'Consulte o histórico da categoria e informe as tentativas desde o último cinco estrelas limitado. O contador passa para o próximo banner limitado da mesma categoria.',
    limit: 'O cálculo informa o máximo de tentativas até um resultado limitado. A publicação detalha pontos da progressão. A calculadora não estima as taxas intermediárias.',
    progression: (start: number, last: number, chance: string) => `A chance do destaque aumenta a partir da tentativa ${start} e chega a ${chance} na tentativa ${last}.`,
    details: 'Explicação oficial das taxas',
    invalid: 'Informe números inteiros não negativos. O pity deve ser menor que o limite da categoria.',
  },
  en: {
    title: 'Silver Palace pity calculator', character: 'Limited character', motive: 'Limited Motive',
    banner: 'Category', pity: 'Current pity', available: 'Available pulls', remaining: 'Pulls to guarantee',
    shortage: 'Extra pulls needed', base: 'Base rate', total: 'Overall rate including guarantee',
    rules: 'Open the history for the category and enter the pulls since your last limited five-star. The counter carries over to the next limited banner in the same category.',
    limit: 'This tool shows the maximum pulls to a limited result. The announcement provides checkpoints for the rate increase. The calculator does not estimate the rates in between.',
    progression: (start: number, last: number, chance: string) => `The featured rate starts rising at pull ${start} and reaches ${chance} at pull ${last}.`,
    details: 'Official rate breakdown',
    invalid: 'Enter non-negative whole numbers. Pity must be below the category limit.',
  },
  es: {
    title: 'Calculadora de pity de Silver Palace', character: 'Personaje limitado', motive: 'Motive limitado',
    banner: 'Categoría', pity: 'Pity actual', available: 'Tiradas disponibles', remaining: 'Tiradas hasta la garantía',
    shortage: 'Tiradas adicionales necesarias', base: 'Probabilidad base', total: 'Probabilidad total con la garantía',
    rules: 'Consulta el historial de la categoría e introduce las tiradas desde el último cinco estrellas limitado. El contador se conserva para el siguiente banner limitado de la misma categoría.',
    limit: 'La calculadora muestra el máximo de tiradas para conseguir un resultado limitado. El anuncio detalla puntos de la progresión. La calculadora no estima las probabilidades intermedias.',
    progression: (start: number, last: number, chance: string) => `La probabilidad del destacado empieza a subir en la tirada ${start} y llega al ${chance} en la tirada ${last}.`,
    details: 'Desglose oficial de probabilidades',
    invalid: 'Introduce números enteros no negativos. El pity debe ser inferior al límite de la categoría.',
  },
} as const;

export function SilverPalaceCalculator({ locale }: { locale: Locale }) {
  const id = useId();
  const c = copy[locale];
  const [banner, setBanner] = useState<SilverBanner>('character');
  const saved = useSyncExternalStore(subscribe, readPlans, initialSnapshot);
  const [drafts, setDrafts] = useState<Partial<Record<SilverBanner, SilverPlan>>>({});
  const plan = drafts[banner] ?? restoreSilverPlans(saved)[banner];
  const rules = silverPalaceBanners[banner];
  const result = plan.pity !== '' && plan.available !== '' ? silverPalaceGuarantee(banner, Number(plan.pity), Number(plan.available)) : null;
  const format = new Intl.NumberFormat(locale, { style: 'percent', minimumFractionDigits: 1 });
  function update(field: keyof SilverPlan, value: string) {
    const next = { ...plan, [field]: value };
    if (next.pity !== '' && next.available !== '' &&
        silverPalaceGuarantee(banner, Number(next.pity), Number(next.available))) {
      setDrafts({ ...drafts, [banner]: undefined });
      savePlan(banner, { pity: String(Number(next.pity)), available: String(Number(next.available)) });
    } else {
      setDrafts({ ...drafts, [banner]: next });
    }
  }

  return <section className="pity-panel panel my-8" id="silver-palace" aria-labelledby={id + '-title'}>
    <h2 id={id + '-title'}>{c.title}</h2>
    <p>{c.rules}</p>
    <div className="card-grid my-4">
      <label>{c.banner}<select value={banner} onChange={event => setBanner(event.target.value as SilverBanner)}>
        <option value="character">{c.character}</option><option value="motive">{c.motive}</option>
      </select></label>
      <label>{c.pity}<input type="number" min={0} max={rules.maximum - 1} step={1} value={plan.pity}
        onChange={event => update('pity', event.target.value)} /></label>
      <label>{c.available} ({rules.ticket})<input type="number" min={0} step={1} value={plan.available}
        onChange={event => update('available', event.target.value)} /></label>
    </div>
    <div role="status">{result ? <dl>
      <dt>{c.remaining}</dt><dd>{result.remaining}</dd>
      <dt>{c.shortage}</dt><dd>{result.shortage}</dd>
    </dl> : <p>{c.invalid}</p>}</div>
    <p>{c.limit}</p>
    <p>{c.progression(rules.increaseFrom, rules.maximum - 1, format.format(rules.lastChance / 100))} <a href={silverPalaceRatesSource}>{c.details}</a></p>
    <ul>{Object.entries(silverPalaceBanners).map(([key, rule]) => <li key={key}>
      <a href={rule.source}>{key === 'character' ? c.character : c.motive}</a> · {rule.maximum} · {c.base} {format.format(rule.base / 100)} · {c.total} {format.format(rule.consolidated / 100)}
    </li>)}</ul>
  </section>;
}
