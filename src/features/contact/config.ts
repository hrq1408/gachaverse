import { z } from 'zod';

// E-mail público de contato do portal (CONTACT_EMAIL no GitHub). Use um endereço
// criado para o site, como contato@gachaversehub.com, e não um e-mail pessoal.
const email = z.email('CONTACT_EMAIL precisa ser um e-mail válido.').max(120);

export function readContactEmail(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? email.parse(trimmed).toLowerCase() : undefined;
}

export const contactEmail = readContactEmail(process.env.NEXT_PUBLIC_CONTACT_EMAIL);
