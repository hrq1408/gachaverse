import { z } from 'zod';

const https = z.url({ protocol: /^https$/ }).refine(value => {
  const { username, password } = new URL(value);
  return !username && !password;
}, 'SUPPORT_URL precisa ser um endereço https sem usuário ou senha.');

// Só a chave aleatória do Pix (UUID). CPF, e-mail e telefone ficariam expostos no site.
const pixRandomKey = z.string().trim().toLowerCase()
  .regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/, 'SUPPORT_PIX_KEY aceita somente a chave aleatória do Pix.');

const platforms: Record<string, string> = {
  'apoia.se': 'Apoia.se', 'www.apoia.se': 'Apoia.se',
  'ko-fi.com': 'Ko-fi', 'www.ko-fi.com': 'Ko-fi',
  'livepix.gg': 'LivePix', 'www.livepix.gg': 'LivePix',
  'buymeacoffee.com': 'Buy Me a Coffee', 'www.buymeacoffee.com': 'Buy Me a Coffee',
};

export type SupportConfig = { url?: string; platform?: string; pixKey?: string };

export function readSupportConfig(env: { enabled?: string; url?: string; pixKey?: string }): SupportConfig | null {
  if (env.enabled !== 'true') return null;
  const url = env.url?.trim() ? https.parse(env.url.trim()) : undefined;
  const pixKey = env.pixKey?.trim() ? pixRandomKey.parse(env.pixKey) : undefined;
  if (!url && !pixKey) throw new Error('SUPPORT_ENABLED=true exige SUPPORT_URL ou SUPPORT_PIX_KEY.');
  return { url, platform: url ? platforms[new URL(url).hostname] : undefined, pixKey };
}

export const support = readSupportConfig({
  enabled: process.env.NEXT_PUBLIC_SUPPORT_ENABLED,
  url: process.env.NEXT_PUBLIC_SUPPORT_URL,
  pixKey: process.env.NEXT_PUBLIC_SUPPORT_PIX_KEY,
});
