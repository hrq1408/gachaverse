'use client';

import { useEffect, useState } from 'react';
import type { Locale } from '@/i18n/locales';

const cutoff = '2027-02-24T05:29:59+08:00';
const end = Date.parse(cutoff);
const labels = {
  'pt-BR': ['Banners de Starsea Call','Prazo do servidor','Encerrados','Fonte oficial','Restam','dias','Apitos gratuitos','Guia de banners','Vizinhos documentados','Buscar por nome','Ocupação','Origem do perfil','Todas','Prévia oficial','Apresentação da época do beta','Retrato indisponível','Encontrado','Ficha editorial','Disponibilidade não confirmada'],
  en: ['Starsea Call offers','Server-time deadline','Ended','Official notice','Time left','days','Free whistles','Banner guide','Documented Neighbors','Search by name','Occupation','Profile origin','All','Official preview','Beta-era introduction','Portrait unavailable','Met','Editorial profile','Availability unconfirmed'],
  es: ['Selecciones de Starsea Call','Plazo del servidor','Finalizados','Aviso oficial','Quedan','días','Silbatos gratis','Guía de selecciones','Vecinos documentados','Buscar por nombre','Ocupación','Origen del perfil','Todas','Vista previa oficial','Presentación de la época beta','Retrato no disponible','Encontrado','Ficha editorial','Disponibilidad sin confirmar'],
} as const;

const guidePaths = {
  'pt-BR':['/artigos/petit-planet-starsea-call/','/artigos/petit-planet-tentativas-gratuitas/','/artigos/petit-planet-vizinhos-documentados/'],
  en:['/en/guides/petit-planet-starsea-call/','/en/guides/petit-planet-free-starsea-calls/','/en/guides/petit-planet-documented-neighbors/'],
  es:['/es/guias/petit-planet-starsea-call/','/es/guias/petit-planet-intentos-gratis/','/es/guias/petit-planet-vecinos-documentados/'],
} as const;

const offers = [
  ['Cloud Waltz','yarn'],['Unfallen Rain','yarn'],['Sprouting Star','sprouting'],
  ['Astral Dreamseeker','dream'],['Galactic Dreamseeker','dream'],['Floradise','floradise'],
] as const;
const formats = {
  yarn: {currency:'Sea Whistle → Yarn', by:'2027-01-05 05:59:59', source:'47645549', copy:[
    'Produção de 20 a 24 Yarn garantida em até dez produções. Yarn restante pode ser usado no próximo Seasonal Picks.',
    'A 20–24 Yarn result is guaranteed within ten Productions. Leftover Yarn carries into the next Seasonal Picks.',
    'Se garantizan de 20 a 24 Yarn en diez producciones o menos. El Yarn restante se conserva para el próximo Seasonal Picks.',
  ]},
  sprouting: {currency:'', by:'2027-01-05 05:59:59', source:'47632239', copy:[
    'Conjunto de móveis de Seasonal Picks. Consulte o custo e o material exigidos na tela do item.',
    'Seasonal Picks furniture set. Check the item screen for its cost and required material.',
    'Conjunto de muebles de Seasonal Picks. Comprueba el coste y el material requerido en la pantalla del objeto.',
  ]},
  dream: {currency:'Curio Sea Whistle', by:'2027-01-13 05:59:59', source:'47645566', copy:[
    'Ao menos uma peça do traje em até dez tentativas. Duplicatas viram Curio Cloth para resgatar peças que faltam.',
    'At least one outfit piece within ten calls. Duplicates turn into Curio Cloth to redeem missing pieces.',
    'Al menos una prenda en diez intentos o menos. Los duplicados se convierten en Curio Cloth para canjear prendas que faltan.',
  ]},
  floradise: {currency:'Curio Sea Whistle', by:cutoff, source:'47645561', copy:[
    'Ao menos um móvel Miracle ou Stellar a cada dez tentativas. Duplicatas viram Curio Blocks, que passam para a próxima temporada.',
    'At least one Miracle- or Stellar-quality furniture item every ten calls. Duplicates turn into Curio Blocks that carry into the next season.',
    'Al menos un mueble Miracle o Stellar cada diez intentos. Los duplicados se convierten en Curio Blocks que se conservan para la próxima temporada.',
  ]},
};
const languages: Locale[] = ['pt-BR','en','es'];
function bannerClock(now: number) {
  const hours = Math.floor(Math.max(0, end - now) / 3600000);
  return [Math.floor(hours / 24), hours % 24];
}

export function PlanetOffers({locale}: {locale: Locale}) {
  const [now, setNow] = useState<number>();
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const c = labels[locale];
  const ended = Boolean(now && now >= end);
  const [days, hours] = now ? bannerClock(now) : [];
  return <section className="panel content-stack mt-6" id="starsea-offers">
    <h2>{c[0]}</h2>
    <div className="flex flex-wrap gap-3"><a className="button secondary" href={guidePaths[locale][0]}>{c[7]}</a><a className="button secondary" href={guidePaths[locale][1]}>{c[6]}</a></div>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {offers.map(([name, type]) => {
        const info = formats[type];
        return <article key={name} className="panel">
          <h3>{name}</h3>
          {info.currency && <p><strong>{info.currency}</strong></p>}
          <p>{info.copy[languages.indexOf(locale)]}</p>
          <p>{type === 'floradise'
            ? <time dateTime={cutoff}>2027-02-24 05:29:59 UTC+8</time>
            : <>{c[1]} · {info.by}</>}</p>
          {type === 'floradise' && now && <p>{ended ? c[2] : `${c[4]} ${days} ${c[5]} · ${hours} h`}</p>}
          <a href={'https://www.hoyolab.com/article/' + info.source}>{c[3]}</a>
        </article>;
      })}
    </div>
  </section>;
}

const roster = [
  ['Yunguo','Cultivadora','Cultivator','Cultivadora'],
  ['Isaki','Treinador de besouros','Beetle trainer','Entrenador de escarabajos'],
  ['Dorjelang','Chapeleiro','Hatmaker','Sombrerero'],
  ['Manna','Atriz de ação','Action actor','Actriz de acción'],
  ['Msafiri','Guia de aventuras','Adventure guide','Guía de aventuras'],
  ['Harpeno','Oficial da patrulha estelar','Starsea patrol officer','Oficial de patrulla estelar'],
  ['Tika','Estudante de agricultura','Agriculture student','Estudiante de agricultura'],
  ['Rebella','Artesã de gemas','Gemsmith','Artesana de gemas'],
  ['Medowlyn','Designer de pelúcias','Plushie designer','Diseñadora de peluches'],
  ['Heyu','Responsável por uma hospedaria termal','Hot spring innkeeper','Responsable de una posada termal'],
  ['Glenn','Comerciante','Shopkeeper','Comerciante'],
] as const;
const storageKey = 'gachaverse:petit-planet:neighbors:v1';
export function PlanetNeighbors({locale}: {locale: Locale}) {
  const c = labels[locale];
  const index = languages.indexOf(locale) + 1;
  const [query, setQuery] = useState('');
  const [job, setJob] = useState('');
  const [origin, setOrigin] = useState('');
  const [met, setMet] = useState<string[]>([]);
  useEffect(() => {
    const load = () => {
      try {
        const data: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
        if (Array.isArray(data)) setMet(data.filter(x => typeof x === 'string'));
      } catch { /* local storage may be disabled */ }
    };
    const timer = window.setTimeout(load);
    return () => window.clearTimeout(timer);
  }, []);
  function toggle(name: string) {
    const next = met.includes(name) ? met.filter(value => value !== name) : [...met, name];
    setMet(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* retain current session state */ }
  }

  return <section className="panel content-stack mt-6" id="planet-neighbors">
    <h2>{c[8]}</h2>
    <div className="planet-fields">
      <label>{c[9]}<input type="search" value={query} onChange={e => setQuery(e.target.value)} /></label>
      <label>{c[10]}<select value={job} onChange={e => setJob(e.target.value)}>
        <option value="">{c[12]}</option>{roster.map(row => <option key={row[0]}>{row[index]}</option>)}
      </select></label>
      <label>{c[11]}<select value={origin} onChange={e => setOrigin(e.target.value)}>
        <option value="">{c[12]}</option><option value="preview">{c[13]}</option><option value="beta">{c[14]}</option>
      </select></label>
    </div>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {roster.map((row, i) => {
        const [name] = row;
        const earlier = name === 'Glenn';
        if (!name.toLowerCase().includes(query.trim().toLowerCase()) || (job && row[index] !== job) ||
           (origin && origin !== (earlier ? 'beta' : 'preview'))) return null;
        return <article className="panel" key={name}>
          <span aria-hidden="true" className="inline-flex rounded-full bg-violet-700 px-4 py-2 font-bold text-white">{name.slice(0, 1)}</span>
          <h3>{name}</h3><p>{row[index]}</p><small>{c[15]} · {earlier ? c[14] : c[13]} · {c[18]}</small>
          <p><a href={guidePaths[locale][2] + (locale === 'pt-BR' ? '#secao-' : '#section-') + (i + 1)}>{c[17]}</a></p>
          <label className="planet-check"><input type="checkbox" checked={met.includes(name)} onChange={() => toggle(name)} /> {c[16]} · {name}</label>
        </article>;
      })}
    </div>
  </section>;
}
