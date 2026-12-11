export function availability(startsAt: string, endsAt: string | undefined, now: number) {
  const end = endsAt ? Date.parse(endsAt) + (endsAt.length === 10 ? 86_400_000 : 0) : Infinity;
  if (now >= end) return 'expired';
  return now < Date.parse(startsAt) ? 'announced' : 'available';
}

export const platformMatches = (labels: string, platform: string) =>
  labels.split(' · ').some(label => label.toLowerCase().includes(platform.toLowerCase()));
