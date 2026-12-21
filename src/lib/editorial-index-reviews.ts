// Cada versão precisa de decisão editorial própria. Consulte docs/indexacao-revisoes.md.
export const reviewedIndexableSlugs: ReadonlyMap<string, ReadonlySet<string>> = new Map([
  ['pt-BR', new Set(['petit-planet-amizade-presentes', 'genshin-anastasya-ou-danica'])],
  ['en', new Set(['petit-planet-friendship-gifts', 'genshin-anastasya-vs-danica'])],
  ['es', new Set(['petit-planet-amistad-regalos', 'genshin-anastasya-o-danica'])],
]);
