'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { trackAction } from '@/lib/analytics';
import type { Locale } from '@/i18n/locales';

const key = 'gachaverse:favorite-games:v1';
const changeEvent = 'gachaverse-favorite-games-change';
const copy = {
  'pt-BR': { title:'Meus jogos favoritos', choose:'Selecione jogos para ver notícias, códigos e datas nesta visita e nas próximas.', news:'Notícias', codes:'Códigos', agenda:'Agenda', empty:'Sem novidades confirmadas no momento.', add:'Favoritar', remove:'Remover dos favoritos' },
  en: { title:'My favorite games', choose:'Select games to see their news, codes and dates on this device.', news:'News', codes:'Codes', agenda:'Agenda', empty:'No confirmed updates right now.', add:'Add to favorites', remove:'Remove from favorites' },
  es: { title:'Mis juegos favoritos', choose:'Selecciona juegos para ver sus noticias, códigos y fechas en este dispositivo.', news:'Noticias', codes:'Códigos', agenda:'Agenda', empty:'No hay novedades confirmadas por ahora.', add:'Añadir a favoritos', remove:'Quitar de favoritos' },
} as const;
let volatile = '[]';
function snapshot() {
  try { return localStorage.getItem(key) ?? '[]'; } catch { return volatile; }
}
function subscribe(update: () => void) {
  window.addEventListener('storage', update);
  window.addEventListener(changeEvent, update);
  return () => {
    window.removeEventListener('storage', update);
    window.removeEventListener(changeEvent, update);
  };
}
function useFavorites() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => '[]');
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch { return []; }
}

export function FavoriteGameButton({ locale, game, label }: { locale: Locale; game: string; label: string }) {
  const selected = useFavorites();
  const active = selected.includes(game);
  const c = copy[locale];
  return <button type="button" className="button secondary favorite-game" aria-pressed={active} title={active ? c.remove : c.add}
    onClick={() => {
      const value = JSON.stringify(active ? selected.filter(item => item !== game) : [...selected, game]);
      volatile = value;
      try { localStorage.setItem(key,value); } catch { /* keep preference in this document */ }
      window.dispatchEvent(new Event(changeEvent));
      trackAction('favorite_game_toggle',{game_slug:game,action:active?'remove':'add',locale});
    }}>{active ? '★' : '☆'} {label}</button>;
}
type Item = { game: string; title: string; href: string };
export function FavoriteGames({ locale, games, news, codes, agenda }: {
  locale: Locale; games: { slug: string; name: string }[];
  news: Item[]; codes: Item[]; agenda: Item[];
}) {
  const selected = useFavorites();
  const c = copy[locale];
  return <section className="favorite-games" aria-labelledby="favorite-games-title">
    <div className="section-heading"><h2 id="favorite-games-title">{c.title}</h2></div>
    <p>{c.choose}</p>
    <div className="actions">{games.map(game => <FavoriteGameButton key={game.slug} locale={locale} game={game.slug} label={game.name} />)}</div>
    {selected.length > 0 && <div className="editorial-agenda">{([[c.news,news],[c.codes,codes],[c.agenda,agenda]] as const).map(([title,items]) => {
      const matching = items.filter(item => selected.includes(item.game)).slice(0, 5);
      return <section className="section-card" key={title}><h3>{title}</h3>{matching.length
        ? <ul>{matching.map(item => <li key={item.game + item.href + item.title}><Link href={item.href}>{item.title}</Link></li>)}</ul>
        : <p>{c.empty}</p>}</section>;
    })}</div>}
  </section>;
}
