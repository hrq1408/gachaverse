type Event = { article: string; title: string; source: string; startsAt: string; endsAt?: string };

const utc = (time: number) => new Date(time).toISOString().replace(/[-:]|\.\d{3}/g, '');
const dateOnly = (value: string) => value.length === 10;
const escapeText = (value: string) => value.replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/[,;]/g, '\\$&');

function fold(line: string) {
  const encoder = new TextEncoder();
  let bytes = 0;
  let result = '';
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (bytes + size > 75) {
      result += '\r\n ';
      bytes = 1;
    }
    result += character;
    bytes += size;
  }
  return result;
}

export function calendarFile(event: Event, snapshot: number) {
  const allDay = dateOnly(event.startsAt);
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//GachaVerse//Agenda//EN', 'BEGIN:VEVENT',
    'UID:' + encodeURIComponent(event.article + '/' + event.title) + '@gachaversehub.com',
    'DTSTAMP:' + utc(snapshot),
    allDay ? 'DTSTART;VALUE=DATE:' + event.startsAt.replaceAll('-', '') : 'DTSTART:' + utc(Date.parse(event.startsAt)),
  ];
  if (event.endsAt && dateOnly(event.endsAt) === allDay) {
    lines.push(allDay
      ? 'DTEND;VALUE=DATE:' + utc(Date.parse(event.endsAt) + 86_400_000).slice(0, 8)
      : 'DTEND:' + utc(Date.parse(event.endsAt)));
  }
  lines.push('SUMMARY:' + escapeText(event.title), 'URL:' + event.source, 'TRANSP:TRANSPARENT', 'END:VEVENT', 'END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}

