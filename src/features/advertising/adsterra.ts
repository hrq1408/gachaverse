import type { AdsterraPlacement } from './config';
import type { Locale } from '@/i18n/locales';

export const adsterraWebsiteId = 6244605;

export const adsterraUnits = {
  native: { id: 32600539, key: '37acfbfb28fb20123bea60d2184ddef8', width: 728, height: 320 },
  mobile: { id: 32600540, key: 'd1688c915807106cd31f0851e0fac563', width: 320, height: 50 },
  article: { id: 32600541, key: '1d7b69f6c690ee8183cc22fe261aa77e', width: 300, height: 250 },
  desktop: { id: 32600542, key: '95da5e5d21664e5436a834c9aa7b4787', width: 728, height: 90 },
} as const;

export const adsterraPrivacy = 'https://adsterra.com/privacy-policy/';
export const adsterraPreferenceKey = 'gachaverse:adsterra:advertising:v2';
export const adsterraPreferenceEvent = 'gachaverse:adsterra:preference';
export const adsterraFrameSandbox = 'allow-scripts';
export type AdsterraFormat = keyof typeof adsterraUnits;
// Unit-level Adult Ads exclusion has been confirmed for 300×250.
export const additionalAdsterraUnitsVerified = process.env.NEXT_PUBLIC_ADSTERRA_ADDITIONAL_UNITS_VERIFIED === 'true';

const scriptOrigin = 'https://bauval.org';

export function adsterraDocument(format: AdsterraFormat) {
  const unit = adsterraUnits[format];
  const policy = "default-src 'none'; script-src 'unsafe-inline' " + scriptOrigin +
    "; frame-src " + scriptOrigin + (format === 'native' ? "; img-src " + scriptOrigin + "; connect-src " + scriptOrigin : "") + "; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'";
  const snippet = format === 'native'
    ? '<div id="container-' + unit.key + '"></div><script async fetchpriority="high" data-cfasync="false" src="' + scriptOrigin + '/21/' + unit.key + '"></script>'
    : '<script>window.atOptions=' + JSON.stringify({ key: unit.key, format: 'iframe',
      height: adsterraUnits[format].height, width: adsterraUnits[format].width, params: {} }) +
      '</script><script data-cfasync="false" src="' + scriptOrigin + '/22/' + unit.key + '"></script>';
  return '<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="' +
    policy + '"><meta name="referrer" content="no-referrer"><style>body{margin:0}</style></head><body>' +
    snippet + '</body></html>';
}

export function adsterraFormat(placement: AdsterraPlacement, width: number, additionalUnits: boolean): AdsterraFormat | null {
  if (placement === 'home' && additionalUnits) {
    if (width >= adsterraUnits.desktop.width) return 'desktop';
    if (width >= adsterraUnits.mobile.width) return 'mobile';
  }
  if (placement === 'game' && additionalUnits && width >= adsterraUnits.native.width) return 'native';
  return width >= adsterraUnits.article.width ? 'article' : null;
}

export const adsterraCopy = {
  'pt-BR': {
    label: 'Publicidade', allow: 'Permitir publicidade do Adsterra',
    notice: 'Se você autorizar a publicidade no Brasil, seu navegador se conectará diretamente ao Adsterra, que pode receber seu endereço IP, dados do navegador e informações sobre interações com anúncios. O fornecedor pode usar cookies ou identificadores para exibir e medir anúncios. A política do Adsterra identifica empresas no Chipre e nos Emirados Árabes Unidos e descreve possível tratamento em outros países. Você pode retirar a autorização nas preferências de cookies do rodapé.',
  },
  en: {
    label: 'Advertisement', allow: 'Allow Adsterra advertising',
    notice: 'If you allow advertising in Brazil, your browser connects directly to Adsterra, which may receive your IP address, browser data and information about interactions with ads. The provider may use cookies or identifiers to display and measure ads. Adsterra’s policy identifies companies in Cyprus and the United Arab Emirates and describes potential processing in other countries. You can withdraw permission in the footer cookie preferences.',
  },
  es: {
    label: 'Publicidad', allow: 'Permitir publicidad de Adsterra',
    notice: 'Si autorizas la publicidad en Brasil, tu navegador se conecta directamente a Adsterra, que puede recibir tu dirección IP, datos del navegador e información sobre interacciones con anuncios. El proveedor puede usar cookies o identificadores para mostrar y medir anuncios. La política de Adsterra identifica empresas en Chipre y en los Emiratos Árabes Unidos y describe el posible tratamiento en otros países. Puedes retirar el permiso en las preferencias de cookies del pie de página.',
  },
} satisfies Record<Locale, { label: string; allow: string; notice: string }>;
