export const coverWidths = [320, 480, 768] as const;

export function responsiveCoverPath(source: string, width: typeof coverWidths[number]) {
  return `/images/editorial-responsive${source}.${width}.webp`;
}
