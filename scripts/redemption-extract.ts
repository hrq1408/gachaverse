import { z } from 'zod';

const dateTime = z.iso.datetime({ offset: true });
const codeLabel = /(?:redemption codes?|redeem codes?|gift codes?|c[oó]digos?(?:\s+(?:de\s+(?:resgate|canje)|promociona(?:l|is|les)))?)/iu;
const rewardLabel = /(?:rewards?|recompensas?)/iu;
const expiryLabel = /(?:valid until|expires(?:\s+(?:on|at))?|until|v[aá]lid[oa]s?\s+(?:at[eé]|hasta)|(?:vence|expira)(?:\s+(?:em|el))?)/iu;
const token = /^\s*([A-Z0-9]{4,40})(?=$|[\s|,;—–])/iu;

function deadlines(value: string) {
  const results = new Set<string>();
  const pattern = /(\d{4})[-/](\d{2})[-/](\d{2})[T ](\d{2}:\d{2}(?::\d{2})?)\s*(?:\(\s*)?(?:(UTC|GMT)\s*)?(Z|[+-]\d{1,2}(?::?\d{2})?)?/giu;
  for (const [, year, month, day, time, standard, zone] of value.matchAll(pattern)) {
    if (!standard && !zone) continue;
    const offset = !zone || zone.toUpperCase() === 'Z' ? 'Z' :
      zone[0] + zone.slice(1).replace(':', '').padStart(zone.length <= 3 ? 2 : 4, '0').padEnd(4, '0').replace(/^(..)(..)$/, '$1:$2');
    const instant = year + '-' + month + '-' + day + 'T' + (time.length === 5 ? time + ':00' : time) + offset;
    if (dateTime.safeParse(instant).success) results.add(new Date(instant).toISOString());
  }
  return [...results];
}

export function extractCodeBlocks(description: string, rewardAmount: (value: string) => number | undefined, singleReward: RegExp) {
  const text = description.normalize('NFKC');
  const qualify = !/\b(?:not valid|expired|unverified|example|sample|cannot|region|servers?|only|except|either|exclusive|eligible|eligibility|chance|platform|participating|requisito|restricci[oó]n|limitad[oa]s?|ou|solo|apenas|somente|excepto|exemplo|ejemplo|vencid[oa]|expirad[oa]|servidor(?:es)?)\b/iu.test(text);
  const lines = text.split(/\r?\n/).map(line => line.replace(/^\s*[\p{Extended_Pictographic}\uFE0F]+\s*/u, ''));
  const label = new RegExp('^\\s*(?:[-*•]\\s*)?' + codeLabel.source + '(?:\\s*#?\\d{1,2})?\\s*[:=]\\s*(.+)$', 'iu');
  const heading = new RegExp('^\\s*' + codeLabel.source + '\\s*:?\\s*$', 'iu');
  const reward = new RegExp('^\\s*' + rewardLabel.source + '\\s*[:=]\\s*(.+)$', 'iu');
  const expiry = new RegExp('^\\s*' + expiryLabel.source + '\\s*[:=]?\\s*(.+)$', 'iu');
  const blocks: { code: string; tail: string; index: number; labeled: boolean }[] = [];
  let underHeading = false;
  for (const [index, line] of lines.entries()) {
    if (heading.test(line)) { underHeading = true; continue; }
    const marked = label.exec(line)?.[1];
    const candidate = marked ?? (underHeading ? line.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '') : '');
    const match = token.exec(candidate);
    if (marked && /^[A-Z0-9]{4,40}(?:\s*[,;]\s*[A-Z0-9]{4,40})+$/iu.test(marked)) {
      for (const code of marked.split(/\s*[,;]\s*/)) blocks.push({ code, index, tail: '', labeled: false });
      continue;
    }
    if (match && /^[A-Z0-9]+$/.test(match[1].toUpperCase()) && !/^\s*\d+\s*(?:[|—–]|$)/.test(candidate)) {
      const tail = candidate.slice(match[0].length).trim();
      if (marked || !tail || /^[|—–]/.test(tail)) {
        blocks.push({ code: match[1], index, tail, labeled: Boolean(marked) });
        continue;
      }
    }
    if (line.trim() && !expiry.test(line) && !reward.test(line)) underHeading = false;
  }
  const globalDates = lines.flatMap(line => deadlines(expiry.exec(line)?.[1] ?? ''));
  const uniqueGlobal = [...new Set(globalDates)];
  return blocks.map(({ code, tail, index, labeled }, position) => {
    const inline = tail.split(/\s*[|—–]\s*/u).filter(Boolean);
    const inlineExpiry = inline.map(part => expiry.exec(part)?.[1]).filter((value): value is string => Boolean(value));
    const local = lines.slice(index + 1, blocks[position + 1]?.index ?? lines.length);
    const rewards = [...inline.filter(part => !expiry.test(part)), ...local.flatMap(line => reward.exec(line)?.[1] ?? [])];
    const ownDates = inlineExpiry.flatMap(deadlines);
    const dates = ownDates.length ? [...new Set(ownDates)] : uniqueGlobal;
    const exact = rewards.length === 1 && singleReward.test(rewards[0]);
    const safe = qualify && exact && (labeled || /^[|—–]/.test(tail)) &&
      inline.length <= 2 && (!inlineExpiry.length || ownDates.length === 1) &&
      (blocks.length === 1 || ownDates.length === 1 || (uniqueGlobal.length === 1 && inline.length > 0)) &&
      !(ownDates.length && uniqueGlobal.some(date => date !== ownDates[0]));
    return { code, reward: rewardAmount(rewards[0] ?? ''), expiresAt: dates.length === 1 ? dates[0] : undefined, complete: safe && dates.length === 1 };
  });
}
