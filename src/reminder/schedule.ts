// 알림을 보낼 때인지, 목표가 오늘 할 목표인지 판단한다. 판단은 모두 서울 시간으로 한다. (US-2-3/AC-1 경계 조건)
// 지금은 껍데기만 있다. 구현은 US 2-3 plan.md의 T2에서 한다.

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

/** 지금이 고른 요일인지 판단한다. */
export function isNotifyDay(_settings: ReminderSettings, _now: Date): boolean {
  return false;
}

/** 지금이 정한 시각이거나 그 뒤인지 판단한다. */
export function isNotifyTime(_settings: ReminderSettings, _now: Date): boolean {
  return false;
}

/** 지금이 목표의 시작일과 마감일 사이인지 판단한다. */
export function isActiveOn(_goal: GoalPeriod, _now: Date): boolean {
  return false;
}
