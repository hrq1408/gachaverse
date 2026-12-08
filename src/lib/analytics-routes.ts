export function editorialSlug(path: string) {
  return /^\/(?:artigos|en\/guides|es\/guias)\/([a-z0-9-]+)\/$/.exec(path)?.[1];
}

export function measuredTool(path: string) {
  if (/^\/(?:ferramentas\/calculadora-pity|en\/pity-calculator|es\/calculadora-pity)\/$/.test(path)) return 'calculadora-pity';
  if (/^\/(?:ferramentas\/build-lab|en\/meta-center|es\/centro-meta)\/$/.test(path)) return 'build-lab';
  if (/^\/(?:ferramentas\/petit-planet|en\/petit-planet-center|es\/centro-petit-planet)\/$/.test(path)) return 'petit-planet';
  if (path === '/ferramentas/warp-tracker/') return 'warp-tracker';
}
