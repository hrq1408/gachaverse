import type { Locale } from '@/i18n/locales';
import { PortraitImage } from './portrait-image';
import { displayedName, type RosterMember } from './team-model';
import styles from './character-portrait.module.css';

const affinityByElement: Record<string, string> = {
  Fire:'ember', Pyro:'ember', Fusion:'ember', 'Genesis Flare':'ember',
  Ice:'frost', Cryo:'frost', Glacio:'frost', Frost:'frost',
  Lightning:'volt', Electric:'volt', Electro:'volt',
  Wind:'wind', Aero:'wind', Anemo:'wind', Dendro:'wind',
  Imaginary:'gold', Geo:'gold', Spectro:'gold', 'Auric Ink':'gold',
  Hydro:'water', Lumiflux:'water',
  Quantum:'void', Ether:'void', Havoc:'void',
  Physical:'steel', 'Honed Edge':'steel',
};
const roleMark: Record<string, string> = {
  Attack:'cross', Destruction:'cross', Rupture:'cross', Erudition:'cross', 'The Hunt':'cross',
  Defense:'shield', Preservation:'shield',
  Support:'halo', Abundance:'halo', Harmony:'halo',
  Stun:'burst', Anomaly:'burst', Nihility:'burst',
  Armorer:'shield', Remembrance:'halo', Elation:'burst',
  Sword:'cross', Broadblade:'cross', Claymore:'cross', Polearm:'cross', Bow:'burst',
  Pistols:'burst', Gauntlets:'shield', Catalyst:'halo', Rectifier:'halo',
};
const missing = {
  'pt-BR':'Sem retrato oficial', en:'Official portrait unavailable', es:'Sin retrato oficial',
} as const;

export function CharacterPortrait({ row, locale, className, compact = false }: {
  row: RosterMember; locale: Locale; className?: string; compact?: boolean;
}) {
  const role = row.classification ?? row.role;
  const name = displayedName(row, locale);
  const initials = name.split(/[\s·:•]+/u).filter(Boolean).slice(0, 2).map(part => [...part][0]).join('');
  const details = [missing[locale], row.element?.[locale], role?.[locale], row.rarity].filter(Boolean).join(' · ');
  return <span className={className}>
    <PortraitImage src={row.portrait} size={320} fallback={
      <span className={styles.plate} data-game={row.game} data-affinity={affinityByElement[row.element?.en ?? ''] ?? 'neutral'}
        data-mark={roleMark[role?.en ?? ''] ?? 'diamond'} data-rarity={row.rarity} data-compact={compact}
        role="img" aria-label={details} title={details}>
        {!compact && row.element && <span className={styles.affinity} aria-hidden="true">{row.element[locale]}</span>}
        <span className={styles.emblem} aria-hidden="true"><span>{initials.toLocaleUpperCase(locale)}</span></span>
        {!compact && <span className={styles.caption} aria-hidden="true">{missing[locale]}</span>}
      </span>
    } />
  </span>;
}
