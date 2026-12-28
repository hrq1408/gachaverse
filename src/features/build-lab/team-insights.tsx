'use client';

import { useState } from 'react';
import type { Locale } from '@/i18n/locales';
import type { MetaGame } from './meta';
import { axes, evaluateTeam, generateTeams, suggestReplacements } from './team-evaluation';
import { parseCollection, serializeCollection, type Collection } from './collection';
import { displayedName, type RosterMember } from './team-model';
import { CharacterPortrait } from './character-portrait';
import styles from './team.module.css';

const copy = {
  'pt-BR': {
    partial:'Nota preliminar', unknown:'Sem evidência para pontuar', low:'Confiança baixa · apenas critérios documentados',
    positive:'Ponto forte', conditional:'Depende da situação', gap:'Ponto fraco',
    missing:'Para avaliar esta equipe, ainda faltam dados sobre habilidades ativas, requisitos dos bônus, sobrevivência e uso de recursos na rotação.',
    title:'Análise da equipe', invalid:'Há personagens incompatíveis nesta formação.', incomplete:'Preencha todos os slots para avaliar a formação.',
    insufficient:'As fontes disponíveis ainda não permitem pontuar esta formação.', heuristic:'Percentual de critérios verificados atendidos. A nota mede compatibilidade documentada.',
    axes:['Sinergia','Ofensiva','Sobrevivência','Rotação','Recursos','Compatibilidade'],
    grades:['Fraca','Regular','Boa','Muito boa','Excelente'], confidence:'Confiança moderada · considera apenas as evidências listadas',
    source:'Fonte', swaps:'Substituições para testar', apply:'Aplicar', compare:'Comparar', clear:'Remover referência', before:'Referência', after:'Equipe atual',
    mine:'Meus personagens', level:'Nível', upgrades:'Investimento (0 a 6)', export:'Exportar coleção', import:'Importar coleção',
    importNote:'A importação mescla a coleção e atualiza os personagens presentes no arquivo.', error:'Arquivo inválido ou armazenamento indisponível.',
    start:'Gerar equipes da coleção', noTeams:'Nenhuma formação com cobertura suficiente foi encontrada.', generated:'Formações encontradas',
    required:'Manter personagem', excluded:'Excluir personagem', any:'Qualquer', pending:'Sem nota',
  },
  en: {
    partial:'Preliminary score', unknown:'Evidence unavailable', low:'Low confidence · documented criteria only',
    positive:'Strength', conditional:'Situational', gap:'Weakness',
    missing:'Scoring this lineup requires more evidence on active skills, buff requirements, survivability, and resource use during the rotation.',
    title:'Team analysis', invalid:'This lineup has incompatible characters.', incomplete:'Fill every slot to evaluate the lineup.',
    insufficient:'The available sources do not support scoring this lineup yet.', heuristic:'Share of verified checks met. The score measures documented compatibility.',
    axes:['Synergy','Offense','Survival','Rotation','Resources','Compatibility'],
    grades:['Weak','Fair','Good','Very good','Excellent'], confidence:'Moderate confidence · based on the evidence shown',
    source:'Source', swaps:'Replacements to try', apply:'Apply', compare:'Compare', clear:'Clear reference', before:'Reference', after:'Current team',
    mine:'My characters', level:'Level', upgrades:'Investment (0 to 6)', export:'Export collection', import:'Import collection',
    importNote:'Import merges the collection and updates characters present in the file.', error:'Invalid file or storage unavailable.',
    start:'Generate teams from collection', noTeams:'No lineup with enough evidence was found.', generated:'Lineups found',
    required:'Keep character', excluded:'Exclude character', any:'Any', pending:'Unscored',
  },
  es: {
    partial:'Puntuación preliminar', unknown:'Falta evidencia', low:'Confianza baja · solo criterios documentados',
    positive:'Fortaleza', conditional:'Condicional', gap:'Debilidad',
    missing:'Para evaluar esta formación faltan datos sobre habilidades activas, requisitos de las mejoras, supervivencia y uso de recursos en la rotación.',
    title:'Análisis del equipo', invalid:'Esta formación tiene personajes incompatibles.', incomplete:'Llena todos los puestos para evaluar la formación.',
    insufficient:'Las fuentes disponibles aún no permiten puntuar esta formación.', heuristic:'Proporción de criterios verificados cumplidos. La puntuación mide compatibilidad documentada.',
    axes:['Sinergia','Ataque','Supervivencia','Rotación','Recursos','Compatibilidad'],
    grades:['Débil','Regular','Buena','Muy buena','Excelente'], confidence:'Confianza moderada · basada en las evidencias mostradas',
    source:'Fuente', swaps:'Sustituciones para probar', apply:'Aplicar', compare:'Comparar', clear:'Quitar referencia', before:'Referencia', after:'Equipo actual',
    mine:'Mis personajes', level:'Nivel', upgrades:'Inversión (0 a 6)', export:'Exportar colección', import:'Importar colección',
    importNote:'La importación combina la colección y actualiza los personajes presentes en el archivo.', error:'Archivo inválido o almacenamiento no disponible.',
    start:'Generar equipos de la colección', noTeams:'No se encontró una formación con suficientes evidencias.', generated:'Formaciones encontradas',
    required:'Mantener personaje', excluded:'Excluir personaje', any:'Cualquiera', pending:'Sin puntuación',
  },
} as const;

export function TeamInsights({ game, locale, slots, roster, collection, apply }: {
  game: MetaGame; locale: Locale; slots: string[]; roster: RosterMember[]; collection: Collection; apply: (slots: string[]) => void;
}) {
  const c = copy[locale];
  const [ownedSwaps, setOwnedSwaps] = useState(false);
  const [baseline, setBaseline] = useState<string[]>([]);
  const [required, setRequired] = useState('');
  const [excluded, setExcluded] = useState('');
  const [generation, setGeneration] = useState<{ key: string; results: ReturnType<typeof generateTeams> } | null>(null);
  const upgrades = Object.fromEntries(Object.entries(collection).map(([id, row]) => [id, row.upgrades]));
  const generationKey = JSON.stringify([required, excluded, Object.entries(upgrades).sort(([a], [b]) => a.localeCompare(b))]);
  const generated = generation?.key === generationKey ? generation.results : null;
  const analysis = evaluateTeam(game, slots, upgrades);
  const swaps = suggestReplacements(game, slots, upgrades, ownedSwaps ? new Set(Object.keys(collection)) : undefined);
  const name = (id: string) => { const row = roster.find(entry => entry.id === id); return row ? displayedName(row, locale) : id; };
  const score = (value: number | null) => value === null ? c.pending : value + '/100';
  const grade = (value: number) => c.grades[[40,60,75,90].filter(boundary => value >= boundary).length];
  const comparisonScore = (value: number | null, coverage: number) => score(value) + ' · ' + coverage + '/' + axes.length;
  const portrait = (id: string) => {
    const row = roster.find(entry => entry.id === id);
    return row && <CharacterPortrait row={row} locale={locale} className={styles.thumbnail} compact />;
  };
  return <aside className={styles.synergy}>
    <h3>{c.title}</h3>
    {analysis.score === null ? <>
      <p>{c[analysis.status as 'invalid' | 'incomplete' | 'insufficient']}</p>
      {analysis.status === 'insufficient' && <p>{c.missing}</p>}
    </> : <>
      <strong>{score(analysis.score)} · {analysis.status === 'scored' ? grade(analysis.score) : c.partial}</strong>
      <p>{analysis.passed}/{analysis.checks} · {c.heuristic} {analysis.status === 'scored' ? c.confidence : c.low}</p>
    </>}
    <dl className={styles.metrics}>{axes.map((axis, index) => {
      const rating = analysis.scores?.[axis];
      return <div key={axis}><dt>{c.axes[index]}</dt><dd>{rating === undefined ? c.unknown
        : <><meter min={0} max={100} value={rating} aria-label={c.axes[index]} /> {rating}</>}</dd></div>;
    })}</dl>
    {analysis.findings.length > 0 && <details open><summary>{c.heuristic}</summary>{analysis.findings.map(item =>
      <p key={item.id}><strong>{c[item.strength]}.</strong> {item.text[locale]} <a href={item.source}>{c.source}</a></p>)}</details>}
    <div className={styles.actions}>
      {slots.some(Boolean) && <button onClick={() => setBaseline(slots)}>{c.compare}</button>}
      {baseline.length > 0 && <button onClick={() => setBaseline([])}>{c.clear}</button>}
    </div>
    {baseline.length > 0 && <div className={styles.comparison}>
      {([[c.before, baseline, evaluateTeam(game, baseline, upgrades).score], [c.after, slots, analysis.score]] as const)
        .map(([label, lineup, rating]) => <section key={label} aria-label={label}>
          <p><strong>{label}</strong> · {score(rating)}</p>
          <ul>{lineup.filter(Boolean).map(id => <li key={id}>{portrait(id)}<span>{name(id)}</span></li>)}</ul>
        </section>)}
    </div>}
    {analysis.status !== 'invalid' && analysis.status !== 'incomplete' && <label>
      <input type="checkbox" checked={ownedSwaps} onChange={event => setOwnedSwaps(event.target.checked)} />
      {{ 'pt-BR': 'Sugerir apenas personagens da minha coleção', en: 'Suggest only characters in my collection', es: 'Sugerir solo personajes de mi colección' }[locale]}
    </label>}
    {ownedSwaps && !swaps.length && analysis.status !== 'invalid' && analysis.status !== 'incomplete' && <p role="status">
      {{ 'pt-BR': 'Nenhuma substituição verificada na coleção para esta equipe.', en: 'No verified replacements in your collection for this team.', es: 'No hay sustituciones verificadas en tu colección para este equipo.' }[locale]}
    </p>}
    {swaps.length > 0 && <details><summary>{c.swaps}</summary>
      <ul>{swaps.map(row => <li key={row.removed + row.id}>
        <div className={styles.swap}>{portrait(row.removed)}<span>{name(row.removed)}</span><span aria-hidden="true">→</span>
          {portrait(row.id)}<span>{name(row.id)}</span></div>
        <p>{c.before} · {comparisonScore(row.before,row.beforeCoverage)} → {comparisonScore(row.after,row.afterCoverage)}</p>
        <p>{row.added[0].text[locale]} <a href={row.added[0].source}>{c.source}</a></p>
        <button className={styles.inlineAction} onClick={() => apply(row.next)}>{c.apply}</button>
      </li>)}</ul>
    </details>}
    <details><summary>{c.start}</summary>
      <div className={styles.filters}>{[[c.required,required,setRequired],[c.excluded,excluded,setExcluded]].map(([label,value,setter]) =>
        <label key={String(label)}>{String(label)}<select value={String(value)} onChange={event => (setter as (x: string) => void)(event.target.value)}>
          <option value="">{c.any}</option>{Object.keys(collection).map(id => <option key={id} value={id}>{name(id)}</option>)}
        </select></label>)}</div>
      <button className={styles.inlineAction} onClick={() => setGeneration({ key: generationKey, results: generateTeams(game, new Set(Object.keys(collection)), required ? [required] : [], new Set(excluded ? [excluded] : []), upgrades) })}>{c.start}</button>
      {generated && (generated.length ? <ol aria-label={c.generated}>{generated.map(row => <li key={row.slots.join('/')}>
        <div className={styles.swap}>{row.slots.map(id => <span key={id}>{portrait(id)}</span>)}</div>
        <p>{row.slots.map(name).join(' · ')} · {comparisonScore(row.score,row.coverage)}</p>
        <p>{row.findings[0].text[locale]}</p><button className={styles.inlineAction} onClick={() => apply(row.slots)}>{c.apply}</button>
      </li>)}</ol> : <p role="status">{c.noTeams}</p>)}
    </details>
  </aside>;
}

export function CollectionPanel({ game, locale, roster, entries, save, ownedOnly, toggle }: {
  game: MetaGame; locale: Locale; roster: RosterMember[]; entries: Collection; save: (next: Collection) => void; ownedOnly: boolean; toggle: () => void;
}) {
  const c = copy[locale];
  const [error, setError] = useState(false);
  return <details className={styles.synergy}>
    <summary>{c.mine} · {Object.keys(entries).length}</summary>
    <div className={styles.actions}>
      <button aria-pressed={ownedOnly} onClick={toggle}>{c.mine}</button>
      <button onClick={() => {
        const href = URL.createObjectURL(new Blob([serializeCollection(game, entries)], { type:'application/json' }));
        const link = document.createElement('a');
        link.href = href;
        link.download = 'gachaverse-' + game + '.json';
        link.click();
        setTimeout(() => URL.revokeObjectURL(href), 1000);
      }}>{c.export}</button>
    </div>
    <p>{c.importNote}</p>
    <label>{c.import} <input type="file" accept=".json,application/json" onChange={async event => {
      const file = event.currentTarget.files?.[0];
      event.currentTarget.value = '';
      if (!file) return;
      try {
        if (file.size > 100_000) throw new Error('Arquivo excede o limite.');
        save({ ...entries, ...parseCollection(await file.text(), game) });
        setError(false);
      } catch { setError(true); }
    }} /></label>
    {error && <p role="alert">{c.error}</p>}
    {roster.filter(row => entries[row.id]).map(row => <fieldset key={row.id} className={styles.filters}>
      <legend>{displayedName(row, locale)}</legend>
      <CharacterPortrait row={row} locale={locale} className={styles.thumbnail} compact />
      {(['level','upgrades'] as const).map(field => <label key={field}>{c[field]}<input type="number" min={field === 'level' ? 1 : 0} max={field === 'level' ? 100 : 6}
        value={entries[row.id][field]} onChange={event => {
          const value = event.target.valueAsNumber;
          if (Number.isInteger(value) && value >= (field === 'level' ? 1 : 0) && value <= (field === 'level' ? 100 : 6)) {
            save({ ...entries, [row.id]: { ...entries[row.id], [field]: value } });
          }
        }} /></label>)}
    </fieldset>)}
  </details>;
}
