import { el } from '../dom';
import { isReminderDue, seoulClock, type ReminderState } from './schedule';

const CHECK_INTERVAL = 1000;

/** 알림 카드의 문구. 알림 배너와 알림 미리보기가 함께 쓴다. (와이어프레임 goal-reminder) */
export function reminderLines(weekday: string, time: string, remaining: number): HTMLElement[] {
  return [
    el('span', { className: 'reminder-card__when' }, `멘토링 · ${weekday} ${time}`),
    el('strong', {}, `오늘 실천할 멘토링 목표가 ${remaining}개 남아 있어요!`),
    el('span', { className: 'reminder-card__hint' }, '탭하면 액션 플랜 화면으로 이동'),
  ];
}

export type ReminderBannerInput = {
  state: () => ReminderState;
  /** 완료하지 않은 오늘의 목표 수 */
  remaining: (now: Date) => number;
  /** 그날의 알림을 확인한 것으로 저장한다. */
  onChecked: (date: string) => void;
  /** 배너를 탭하면 부른다. */
  onOpen: () => void;
};

/** 앱을 열 때와 열려 있는 동안 알림 시각을 확인해 화면 위에 배너를 보인다. (US-2-3/AC-1 · AC-4 ~ AC-8) */
export function startReminderBanner(area: HTMLElement, input: ReminderBannerInput): void {
  let shown: { date: string; weekday: string; time: string; remaining: number } | undefined;

  const close = () => {
    shown = undefined;
    area.replaceChildren();
  };

  const show = (next: NonNullable<typeof shown>) => {
    shown = next;
    const card = el('button', { type: 'button', className: 'reminder-card' }, ...reminderLines(next.weekday, next.time, next.remaining));
    card.addEventListener('click', () => {
      close();
      input.onOpen();
    });
    area.replaceChildren(card);
  };

  const check = () => {
    const now = new Date();
    const { date, weekday } = seoulClock(now);
    const remaining = input.remaining(now);
    if (shown) {
      // 배너가 보이는 동안 목표를 완료하면 개수를 맞추고, 남은 목표가 없거나 날이 바뀌면 닫는다.
      if (shown.date !== date || remaining === 0) close();
      else if (shown.remaining !== remaining) show({ ...shown, remaining });
    }
    const state = input.state();
    if (!isReminderDue(state, now)) return;
    // 남은 목표가 없어도 그날은 확인한 것으로 본다. (US-2-3/AC-5 · plan.md 결정)
    input.onChecked(date);
    if (remaining > 0) show({ date, weekday, time: state.settings.time, remaining });
  };

  check();
  setInterval(check, CHECK_INTERVAL);
}
