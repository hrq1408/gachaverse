import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import sharp from 'sharp';
import { articles } from '../src/content/articles';
import { coverWidths, responsiveCoverPath } from '../src/lib/responsive-covers';

async function buildResponsiveCovers() {
  const covers = [...new Set(articles.map(article => article.imagem))];
  for (const source of covers) {
    for (const width of coverWidths) {
      const target = join('public', responsiveCoverPath(source, width));
      await mkdir(dirname(target), { recursive: true });
      await sharp(join('public', source)).rotate().resize({ width }).webp({ quality: 76 }).toFile(target);
    }
  }
}

buildResponsiveCovers().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
