import type { Locale } from '@/i18n/locales';
import { support } from './config';
import { CopyPixKey } from './copy-pix-key';

const copy = {
  'pt-BR': {
    heading: 'Apoie o GachaVerse',
    text: 'As ferramentas e os códigos são gratuitos. Se eles ajudam no seu dia, um apoio mantém o site no ar e sem anúncios em excesso.',
    button: (platform?: string) => platform ? `Apoiar no ${platform} (nova aba)` : 'Apoiar o GachaVerse (nova aba)',
    pix: 'Pix (chave aleatória):', copy: 'Copiar chave Pix', copied: 'Chave Pix copiada.', failed: 'Selecione a chave para copiar.',
    footer: 'Apoie o GachaVerse',
  },
  en: {
    heading: 'Support GachaVerse',
    text: 'The tools and codes are free. If they help you every day, your support keeps the site running without excessive ads.',
    button: (platform?: string) => platform ? `Support on ${platform} (new tab)` : 'Support GachaVerse (new tab)',
    pix: 'Pix (random key):', copy: 'Copy Pix key', copied: 'Pix key copied.', failed: 'Select the key to copy it.',
    footer: 'Support GachaVerse',
  },
  es: {
    heading: 'Apoya a GachaVerse',
    text: 'Las herramientas y los códigos son gratuitos. Si te ayudan cada día, tu apoyo mantiene el sitio sin exceso de anuncios.',
    button: (platform?: string) => platform ? `Apoyar en ${platform} (nueva pestaña)` : 'Apoyar a GachaVerse (nueva pestaña)',
    pix: 'Pix (clave aleatoria):', copy: 'Copiar clave Pix', copied: 'Clave Pix copiada.', failed: 'Selecciona la clave para copiarla.',
    footer: 'Apoya a GachaVerse',
  },
} as const;

/** Caixa de apoio dos leitores. Some por completo enquanto SUPPORT_ENABLED não estiver ligado. */
export function SupportCallout({ locale = 'pt-BR' }: { locale?: Locale }) {
  if (!support) return null;
  const c = copy[locale];
  return <section className="panel my-6" aria-labelledby="apoie-gachaverse">
    <h2 id="apoie-gachaverse">{c.heading}</h2>
    <p>{c.text}</p>
    {support.url && <p><a className="button primary" href={support.url} rel="noopener" target="_blank">{c.button(support.platform)}</a></p>}
    {support.pixKey && <p>{c.pix} <code>{support.pixKey}</code> <CopyPixKey pixKey={support.pixKey} label={c.copy} copied={c.copied} failed={c.failed} /></p>}
  </section>;
}

export function SupportFooterLink({ locale = 'pt-BR' }: { locale?: Locale }) {
  if (!support?.url) return null;
  return <a href={support.url} rel="noopener" target="_blank">{copy[locale].footer}</a>;
}
