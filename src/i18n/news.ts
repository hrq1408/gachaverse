import { toolTitles } from './tools';
import { gamingDesks } from '@/lib/gaming-editorial';

export const newsLabels = {
  'pt-BR': gamingDesks.noticias['pt-BR'],
  en: toolTitles.en.news,
  es: toolTitles.es.news,
} as const;
