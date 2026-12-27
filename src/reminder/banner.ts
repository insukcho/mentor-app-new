import { el } from '../dom';
import type { ReminderListener } from './scheduler';

/** 알림의 문구. 알림 카드와 브라우저 알림이 함께 쓴다. (와이어프레임 goal-reminder) */
export function reminderText(weekday: string, time: string, remaining: number): { when: string; message: string } {
  return { when: `멘토링 · ${weekday} ${time}`, message: `오늘 실천할 멘토링 목표가 ${remaining}개 남아 있어요!` };
}

/** 알림 카드의 내용. 알림 배너와 알림 미리보기가 함께 쓴다. (와이어프레임 goal-reminder) */
export function reminderLines(weekday: string, time: string, remaining: number): HTMLElement[] {
  const { when, message } = reminderText(weekday, time, remaining);
  return [
    el('span', { className: 'reminder-card__when' }, when),
    el('strong', {}, message),
    el('span', { className: 'reminder-card__hint' }, '탭하면 액션 플랜 화면으로 이동'),
  ];
}

export type ReminderBannerInput = {
  /** 알림 시각을 발행하는 쪽에 구독한다. */
  subscribe: (listener: ReminderListener) => void;
  /** 완료하지 않은 오늘의 목표 수 */
  remaining: (now: Date) => number;
  /** 배너를 탭하면 부른다. */
  onOpen: () => void;
};

/** 알림 시각을 구독해 화면 위에 배너를 보인다. 배너를 닫는 함수를 돌려준다. (US-2-3/AC-1 · AC-4 · AC-5) */
export function mountReminderBanner(area: HTMLElement, input: ReminderBannerInput): { close: () => void } {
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

  input.subscribe((event) => {
    const remaining = input.remaining(event.now);
    if (event.type === 'due') {
      const { date, weekday, time } = event;
      if (remaining > 0) show({ date, weekday, time, remaining });
    } else if (shown) {
      // 배너가 보이는 동안 목표를 완료하면 개수를 맞추고, 남은 목표가 없거나 날이 바뀌면 닫는다.
      if (shown.date !== event.date || remaining === 0) close();
      else if (shown.remaining !== remaining) show({ ...shown, remaining });
    }
  });

  return { close };
}
