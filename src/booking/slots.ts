// 가능한 시간 계산과 표기. 비교는 UTC 시각으로, 표기는 크리스의 현지 시간(서울)으로 한다.

const SEOUL = 'Asia/Seoul';

/**
 * 멘토와 크리스가 모두 가능한 시간을 이른 순서로 돌려준다.
 * 지금 시각과 같거나 이른 시간은 지난 시간으로 보고 뺀다. (US 1-3 intent.md "정한 것")
 */
export function commonSlots(mentorSlots: string[], chrisSlots: string[], now: Date): string[] {
  const chris = new Set(chrisSlots.map((slot) => Date.parse(slot)));
  return mentorSlots
    .filter((slot) => chris.has(Date.parse(slot)) && Date.parse(slot) > now.getTime())
    .sort((a, b) => Date.parse(a) - Date.parse(b));
}

const parts = new Intl.DateTimeFormat('ko-KR', {
  timeZone: SEOUL,
  weekday: 'short',
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function seoulParts(slot: string): Record<'weekday' | 'month' | 'day' | 'hour' | 'minute', string> {
  const map = Object.fromEntries(parts.formatToParts(new Date(slot)).map((p) => [p.type, p.value]));
  return { weekday: map.weekday, month: map.month, day: map.day, hour: map.hour, minute: map.minute };
}

/** "화 19:00" */
export function slotLabel(slot: string): string {
  const p = seoulParts(slot);
  return `${p.weekday} ${p.hour}:${p.minute}`;
}

/** "화 12/8 19:00" */
export function slotDateLabel(slot: string): string {
  const p = seoulParts(slot);
  return `${p.weekday} ${p.month}/${p.day} ${p.hour}:${p.minute}`;
}
