'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { Activity, BookOpen, Boxes, Check, Crosshair, History, LayoutDashboard, Shield, Users } from 'lucide-react';
import { silverPalaceRoster } from '@/content/silver-palace';
import { games } from '@/content/catalog';
import type { Locale } from '@/i18n/locales';
import { gameHubPath, toolPath } from '@/i18n/tools';
import { buildCharacters, characterPath } from './catalog';
import { metaRoster, teamSize, type MetaGame } from './meta';
import { metaCopy } from './copy';
import { consoleCopy } from './console-copy';
import { TeamBuilder } from './team';
import { displayedName } from './team-model';
import { CharacterPortrait } from './character-portrait';
import { PlannerPanel } from './planner-panel';
import s from './meta-console.module.css';

const sections = ['overview', 'characters', 'team', 'builds', 'materials', 'updates'] as const;
const icons = [LayoutDashboard, Users, Crosshair, Shield, Boxes, History];
const defaultGame = 'zenless-zone-zero';
const combatGames = games.filter(game => game.slug !== 'petit-planet' && game.slug !== 'arknights-endfield' && game.slug !== 'silver-palace');
const subscribe = (update: () => void) => {
  window.addEventListener('hashchange', update);
  return () => window.removeEventListener('hashchange', update);
};
const getHash = () => window.location.hash;
const serverHash = () => '';
const sectionLink = (section: string, game: MetaGame) => '#' + section + '/' + game;

export function MetaConsole({ locale, guides }: { locale: Locale; guides: Record<string, string> }) {
  const hash = useSyncExternalStore(subscribe, getHash, serverHash);
  const [area, gameId] = hash.slice(1).split('/');
  const game = combatGames.find(row => row.slug === gameId) ?? combatGames.find(row => row.slug === defaultGame)!;
  const section = sections.find(id => id === area) ?? 'overview';
  const ui = consoleCopy[locale];
  const c = metaCopy[locale];
  const roster = metaRoster.filter(row => row.game === game.slug);
  const profiles = buildCharacters.filter(row => row.game === game.slug);
  const index = sections.indexOf(section);
  const title = section === 'overview' ? c.radar : ui.nav[index];
  const SectionIcon = section === 'overview' ? Activity : icons[index];

  return <div className={s.console} data-game={game.slug}>
    <header className={s.mast}>
      <Image src={'/images/jogos/' + game.slug + '.webp'} alt="" fill priority sizes="100vw" className={s.mastArt} />
      <div className={s.mastInner}>
        <Link href={gameHubPath(game.slug, locale)} className={s.gameTitle}><Crosshair size={16} aria-hidden />{game.name}</Link>
        <h1>Meta <em>Center</em></h1>
        <p>{c.lead}</p>
      </div>
    </header>
    <div className={s.body}>
      <nav className={s.games} aria-label={ui.switch}>
        {[...combatGames].sort((a,b) => Number(b.slug === defaultGame) - Number(a.slug === defaultGame)).map(item =>
          <a key={item.slug} href={sectionLink(section,item.slug)} aria-current={item.slug === game.slug ? 'true' : undefined}>
            <Image src={'/images/jogos/' + item.slug + '.webp'} alt="" fill sizes="(max-width:600px) 48vw, 270px" />
            <span>{item.name}</span>{item.slug === game.slug && <Check size={18} aria-hidden />}
          </a>)}
      </nav>
      <nav className={s.tabs} aria-label={ui.sections}>
        {sections.map((id, n) => {const Icon = icons[n]; return <a key={id} href={sectionLink(id,game.slug)} aria-current={section === id ? 'page' : undefined}><Icon size={17} aria-hidden />{ui.nav[n]}</a>;})}
      </nav>
      <section className={s.stage} aria-label={title}>
        <div className={s.heading}><SectionIcon size={27} aria-hidden /><div><h2>{title}</h2><p>{ui.intro[index]}</p></div></div>
        {section === 'overview' && <>
          <dl className={s.stats} aria-label={ui.coverage}>
            {[[roster.length,ui.characters],[profiles.length,ui.profiles],[teamSize[game.slug],ui.slots]].map(([n,label]) =>
              <div key={label}><dt>{label}</dt><dd>{n}</dd></div>)}
          </dl>
          {profiles.length === 0 && <p>{ui.noProfiles}</p>}
          <div className={s.radar}>
            {(profiles.length ? roster.filter(row => profiles.some(profile => profile.id === row.id)) : roster.slice(0,2)).map(row =>
              <article key={row.id} className={s.profile}>
                <CharacterPortrait row={row} locale={locale} className={s.art} />
                <div><small>{[row.element?.[locale], row.role?.[locale]].filter(Boolean).join(' · ')}</small>
                <h3>{displayedName(row, locale)}</h3>
                <p>{profiles.some(profile => profile.id === row.id) ? c.review : ui.data}</p>
                {guides[row.id] ? <Link href={guides[row.id]}><BookOpen size={15} aria-hidden />{c.guide}</Link> : <a href={row.source}>{c.source}</a>}
                </div>
              </article>)}
          </div>
          <small>{ui.gallery}</small>
          <div className={s.links}><a href={sectionLink('team',game.slug)}>{ui.nav[2]}</a><Link href={toolPath('calendar',locale)}>{c.calendar}</Link><Link href={gameHubPath(game.slug,locale)}>{ui.hub}</Link></div>
          <details className={s.resources}><summary>{c.roster} · {c.guide}</summary>
            {combatGames.map(item => <div key={item.slug}><Link href={gameHubPath(item.slug,locale)}>{item.name}</Link>
              <ul>{metaRoster.filter(row => row.game === item.slug && guides[row.id]).map(row =>
                <li key={row.id}><Link href={guides[row.id]}>{displayedName(row,locale)}</Link></li>)}</ul>
            </div>)}
          </details>
          <details className={s.resources}><summary>Silver Palace · {c.roster}</summary>
            <ul>{silverPalaceRoster.map(character => <li key={character.name}>
              <a href={character.source}>{character.name}</a> · {character.rarity} ★
            </li>)}</ul>
            <Link href={gameHubPath('silver-palace',locale)}>{ui.hub}</Link>
          </details>
        </>}
        {(section === 'characters' || section === 'team') && <TeamBuilder key={game.slug + section} locale={locale} game={game.slug} mode={section} />}
        {(section === 'builds' || section === 'materials') && <PlannerPanel key={game.slug} locale={locale} game={game.slug} section={section} />}
        {section === 'updates' && <div className={s.radar}>{profiles.length ? profiles.map(row =>
          <article key={row.id} className={s.update}><small>{ui.date} <time dateTime={row.reviewedOn}>{new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(row.reviewedOn))}</time> · v{row.version}</small>
            <h3>{displayedName(roster.find(member => member.id === row.id)!,locale)}</h3>
            <p>{c.stats}: {row.engine}</p>{row.id === 'robin' && <p>{c.confirmed} <a href="https://zenless.hoyoverse.com/en-us/news/167532">{c.source}</a></p>}
            <div className={s.links}><a href={row.sources[0]}>{c.source}</a><Link href={characterPath(row)}>{locale === 'pt-BR' ? ui.open : c.profile}</Link></div>
          </article>) : <p>{ui.noUpdates}</p>}</div>}
      </section>
    </div>
  </div>;
}
