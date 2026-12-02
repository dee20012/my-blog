const WEEKDAYS_JA = ['日', '月', '火', '水', '木', '金', '土'] as const;

export function getNowJstDateString(): string {
  const jst = new Date(Date.now() + 9 * 60 * 60 * 1000);
  return jst.toISOString().slice(0, 10);
}

export function getNowJstDateTimeString(): string {
  const jst = new Date(Date.now() + 9 * 60 * 60 * 1000);
  return jst.toISOString().replace('T', ' ').slice(0, 19);
}

// "YYYY-MM-DD" -> "12/02 (水)" の形式に変換
export function formatShortDateWithDay(dateStr: string): string {
  const match = dateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return dateStr;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  const weekday = WEEKDAYS_JA[utcDate.getUTCDay()] ?? '';

  return `${match[2]}/${match[3]} (${weekday})`;
}

// "YYYY-MM-DD HH:MM:SS" -> "2026/12/02 (水) 14:05" の形式に変換
export function formatDateTimeWithDay(dateTimeStr: string): string {
  const trimmed = dateTimeStr.trim();
  const match = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}:\d{2}))?/);
  if (!match) return trimmed;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const timePart = match[4] ?? '';
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  const weekday = WEEKDAYS_JA[utcDate.getUTCDay()] ?? '';

  return timePart
    ? `${year}/${match[2]}/${match[3]} (${weekday}) ${timePart}`
    : `${year}/${match[2]}/${match[3]} (${weekday})`;
}