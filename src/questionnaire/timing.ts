// 사전 질문지의 시각 표기. 표기는 크리스의 현지 시간(서울)으로 한다.

const MINUTE = 60_000;

const LOCK_BEFORE = 2 * 60 * MINUTE;

/** 세션 2시간 전부터 질문지를 고칠 수 없다. 정확히 2시간 전도 잠긴다. (US-1-4/AC-5 · AC-6) */
export function isLocked(sessionAt: string, now: Date): boolean {
  return now.getTime() >= Date.parse(sessionAt) - LOCK_BEFORE;
}

/** "세션까지 24시간" · "세션까지 1시간 30분" · "세션까지 45분". 남은 시간은 분 단위로 내린다. */
export function remainingLabel(sessionAt: string, now: Date): string {
  const minutes = Math.max(0, Math.floor((Date.parse(sessionAt) - now.getTime()) / MINUTE));
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const text = [hours > 0 ? `${hours}시간` : '', hours === 0 || rest > 0 ? `${rest}분` : ''].filter(Boolean).join(' ');
  return `세션까지 ${text}`;
}

const time = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', hour: 'numeric', minute: '2-digit', hour12: true });

/** "오후 7:00" */
export function savedTimeLabel(savedAt: string): string {
  return time.format(new Date(savedAt));
}
