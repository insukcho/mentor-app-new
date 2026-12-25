// 알림을 보낼 때인지, 목표가 오늘 할 목표인지 판단한다. 판단은 모두 서울 시간으로 한다. (US-2-3/AC-1 경계 조건)

export type ReminderSettings = {
  /** 알림을 받을 요일. "월" ~ "일" */
  days: string[];
  /** 알림을 받을 서울 시각. "21:30" */
  time: string;
};

export type GoalPeriod = {
  /** 시작일. "2026-12-14" */
  from: string;
  /** 마감일. "2026-12-20" */
  due: string;
};

/** 월요일부터 적은 요일 */
export const WEEKDAYS = ['월', '화', '수', '목', '금', '토', '일'];

const SEOUL_OFFSET = 9 * 60 * 60_000;

/** 서울의 날짜 · 요일 · 시각. 서울은 서머타임이 없어 늘 UTC+9다. */
export function seoulClock(now: Date): { date: string; weekday: string; time: string } {
  const seoul = new Date(now.getTime() + SEOUL_OFFSET);
  const iso = seoul.toISOString();
  return { date: iso.slice(0, 10), weekday: WEEKDAYS[(seoul.getUTCDay() + 6) % 7], time: iso.slice(11, 16) };
}

/** 지금이 고른 요일인지 판단한다. */
export function isNotifyDay(settings: ReminderSettings, now: Date): boolean {
  return settings.days.includes(seoulClock(now).weekday);
}

/** 지금이 정한 시각이거나 그 뒤인지 판단한다. */
export function isNotifyTime(settings: ReminderSettings, now: Date): boolean {
  return seoulClock(now).time >= settings.time;
}

/** 지금이 목표의 시작일과 마감일 사이인지 판단한다. 두 날을 모두 포함한다. */
export function isActiveOn(goal: GoalPeriod, now: Date): boolean {
  const { date } = seoulClock(now);
  return goal.from <= date && date <= goal.due;
}
