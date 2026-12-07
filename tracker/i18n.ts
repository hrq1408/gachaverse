export type TrackerLocale = 'pt-BR' | 'en' | 'es';

export const trackerLocale: TrackerLocale = (() => {
  if (typeof location === 'undefined') return 'pt-BR';
  const lang = new URLSearchParams(location.search).get('lang');
  return lang === 'en' || lang === 'es' ? lang : 'pt-BR';
})();

export const tr = (pt: string, en: string, es: string) => trackerLocale === 'en' ? en : trackerLocale === 'es' ? es : pt;

export const trackerPortal = trackerLocale === 'en' ? 'https://gachaversehub.com/en/pity-calculator/'
  : trackerLocale === 'es' ? 'https://gachaversehub.com/es/calculadora-pity/'
  : 'https://gachaversehub.com/ferramentas/warp-tracker/';
