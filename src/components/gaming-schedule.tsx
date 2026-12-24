'use client';

import {useEffect, useId, useState, useSyncExternalStore} from 'react';
import type {freeGameCalendar, gamingCalendar} from '@/content/gaming-calendar';
import type {Locale} from '@/i18n/locales';
import {calendarFile} from '@/lib/gaming-ics';
import {availability, platformMatches} from '@/lib/gaming-availability';

type Entry = (typeof freeGameCalendar | typeof gamingCalendar)[number];
const platforms = ['Steam', 'Epic Games Store', 'Xbox', 'PlayStation', 'Nintendo'];
const words = {
 'pt-BR': ['Todas as opções','Plataforma','Modalidade','Mês','Gênero','Disponibilidade','Nenhum resultado para estes filtros.','Abrir página oficial','Verificado em','Faltam','Janela anunciada','Disponível','Anunciado','Expirado','Gratuito','Pago','Ação','RPG','Simulação','Free-to-play','Grátis para manter','Demonstração','Fim de semana grátis','Teste temporário','Lançamento','Atualização','Evento','Promoção'],
 en: ['All options','Platform','Access type','Month','Genre','Availability','No results match these filters.','Open official page','Checked on','Time left','Announced window','Available','Announced','Expired','Free','Paid','Action','RPG','Simulation','Free-to-play','Free to keep','Demo','Free weekend','Limited-time trial','Release','Update','Event','Sale'],
 es: ['Todas las opciones','Plataforma','Tipo de acceso','Mes','Género','Disponibilidad','No hay resultados para estos filtros.','Abrir página oficial','Verificado el','Tiempo restante','Ventana anunciada','Disponible','Anunciado','Vencido','Gratis','De pago','Acción','Rol','Simulación','Free-to-play','Gratis para conservar','Demo','Fin de semana gratis','Prueba temporal','Lanzamiento','Actualización','Evento','Oferta'],
} as const;
const keys = ['all','platform','mode','month','genre','status','empty','source','checked','left','window','available','announced','expired','free','paid','action','rpg','simulation','permanent','keep','demo','weekend','trial','release','update','event','sale'] as const;

const subscribeToTimeZone = () => () => {};
const localTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
const serverTimeZone = () => 'UTC';
const guideLabels = { 'pt-BR': 'Ler guia', en: 'Read guide', es: 'Leer guía' } as const;

export function ScheduleGrid({ entries, locale, free, compact, snapshot, articleLinks }: {
  entries: Entry[]; locale: Locale; free: boolean; compact: boolean; snapshot: number; articleLinks: Record<string, string>;
}) {
 const copy = Object.fromEntries(keys.map((key, i) => [key, words[locale][i]])) as Record<typeof keys[number], string>;
 const id = useId();
 const timeZone = useSyncExternalStore(subscribeToTimeZone, localTimeZone, serverTimeZone);
 const [now, setNow] = useState(snapshot);
 const [filters, setFilters] = useState<Record<string,string>>({});
 useEffect(() => {
   const timer = setInterval(() => setNow(Date.now()), 30_000);
   return () => clearInterval(timer);
 }, []);
 const months = [...new Set(entries.filter(row => !row.precision).map(row => row.startsAt.slice(0,7)))].sort();
 const filterGroups = [
   { key:'platform', values:platforms },
   ...(free ? [{key:'mode',values:['permanent','keep','demo','weekend','trial']},{key:'status',values:['available','announced','expired']}]
     : [{key:'month',values:months},{key:'genre',values:['action','rpg','simulation']},{key:'mode',values:['release','update','event','sale','free','paid']}]),
 ] as const;
 const month = new Intl.DateTimeFormat(locale,{month:'long',year:'numeric',timeZone:'UTC'});
 const day = new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeZone:'UTC'});
 const instant = new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeStyle:'short',timeZone});
 const hours = new Intl.NumberFormat(locale,{style:'unit',unit:'hour',unitDisplay:'short'});
 const fmt = (value:string) => (value.length === 10 ? day : instant).format(new Date(value));
 const rows = entries.filter(row => {
   const state = availability(row.startsAt,row.endsAt,now);
   const platform = filters.platform;
   return (!platform || platformMatches(row.platform,platform) || (platform === 'PlayStation' && platformMatches(row.platform,'PS5'))) &&
     (!filters.mode || row.kind === filters.mode || row.access === filters.mode) && (!filters.status || filters.status === state) &&
     (!filters.month || (!row.precision && row.startsAt.startsWith(filters.month))) && (!filters.genre || row.genre === filters.genre) &&
     (!compact || (free ? state === 'available' : row.startsAt.slice(0,10) >= new Date(snapshot).toISOString().slice(0,10)));
 }).sort((a,b) => (free && compact ? Number(!a.endsAt) - Number(!b.endsAt) : 0) || a.startsAt.localeCompare(b.startsAt));
 const results = compact ? rows.slice(0,3) : rows;
 const Heading = compact ? 'h3' : 'h2';
 return <>
   {!compact && <div className="actions gaming-filters">
     {filterGroups.map(group => <div key={group.key}>
       <label htmlFor={id+group.key}>{copy[group.key as keyof typeof copy]}</label>
       <select id={id+group.key} value={filters[group.key] ?? ''} onChange={event=>setFilters({...filters,[group.key]:event.target.value})}>
         <option value="">{copy.all}</option>
         {group.values.map(value=><option key={value} value={value}>{group.key === 'month' ? month.format(new Date(value+'-01'))
           : group.key === 'platform' ? value : copy[value as keyof typeof copy]}</option>)}
       </select>
     </div>)}
   </div>}
   {!results.length && <p role="status">{copy.empty}</p>}
   <ul className="card-grid">{results.map(row => {
     const state = availability(row.startsAt,row.endsAt,now);
     const deadline = state === 'available' && row.endsAt && row.endsAt.length > 10 ? Date.parse(row.endsAt) : undefined;
     return <li className="section-card schedule-entry" key={row.title}>
       <p className="eyebrow">{copy[row.kind]} · {row.platform}</p>
       <Heading>{row.title}</Heading>
       {row.precision ? <p>{copy.window} · {row.startsAt.slice(0,4)}</p> : (!row.verifiedOn || row.endsAt || !free) && <p>
         <time dateTime={row.startsAt}>{fmt(row.startsAt)}</time>
         {row.endsAt && <> – <time dateTime={row.endsAt}>{fmt(row.endsAt)}</time></>}
         {(row.startsAt.length > 10 || (row.endsAt?.length ?? 0) > 10) && (' · ' + timeZone)}
       </p>}
       {row.access && <p>{copy[row.access]}</p>}
       {(free || row.endsAt) && <p><strong>{copy[state]}</strong>{deadline !== undefined && <> · {copy.left}: {hours.format(Math.max(1,Math.ceil((deadline-now)/3_600_000)))}</>}</p>}
       {row.verifiedOn && <p>{copy.checked} <time dateTime={row.verifiedOn}>{fmt(row.verifiedOn)}</time></p>}
       <a href={row.source}>{copy.source}<span className="sr-only"> · {row.title}</span></a>
       {!compact && !row.precision && <p><a download={row.article + '.ics'}
         href={'data:text/calendar;charset=utf-8,' + encodeURIComponent(calendarFile(row, snapshot))}>
         {{ 'pt-BR': 'Salvar no calendário (.ics)', en: 'Save to calendar (.ics)', es: 'Guardar en el calendario (.ics)' }[locale]}
         <span className="sr-only"> · {row.title}</span>
       </a></p>}
       {articleLinks[row.article] && <p><a href={articleLinks[row.article]}>{guideLabels[locale]}<span className="sr-only"> · {row.title}</span></a></p>}
       {'stores' in row && row.stores && Object.entries(row.stores).map(([name,url])=><p key={name}><a href={url}>{name}<span className="sr-only"> · {row.title}</span></a></p>)}
     </li>;
   })}</ul>
 </>;
}
