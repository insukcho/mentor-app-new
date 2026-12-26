import { el } from '../dom';
import { reminderLines } from '../reminder/banner';
import { nextNotifyWeekday, WEEKDAYS, type ReminderSettings, type ReminderState } from '../reminder/schedule';

export type RemindersInput = {
  state: () => ReminderState;
  now: () => Date;
  /** 완료하지 않은 오늘의 목표 수 */
  remaining: (now: Date) => number;
  /** 요일이나 시간을 바꾸면 바로 부른다. */
  onChange: (settings: ReminderSettings) => void;
  /** 브라우저 알림 권한. 지원하지 않는 브라우저면 없다. */
  permission: () => NotificationPermission | undefined;
  /** [브라우저 알림 켜기]를 탭하면 부른다. 크리스가 권한을 정하면 끝난다. */
  onEnableNotification: () => Promise<void>;
};

/** 브라우저 알림을 켜는 버튼이나 권한 상태 문구. 권한을 정하면 버튼을 문구로 바꾼다. (US-2-3/AC-11 · AC-12) */
function notificationSetting(input: RemindersInput): HTMLElement {
  const area = el('div', { className: 'reminder-notification' });
  area.setAttribute('aria-live', 'polite');
  const refresh = () => {
    const permission = input.permission();
    if (!permission) return area.replaceChildren();
    if (permission === 'granted') return area.replaceChildren(el('p', {}, '브라우저 알림이 켜져 있습니다.'));
    if (permission === 'denied') return area.replaceChildren(el('p', {}, '브라우저 설정에서 알림을 허용해야 받을 수 있습니다.'));
    const button = el('button', { type: 'button' }, '브라우저 알림 켜기');
    button.addEventListener('click', async () => {
      await input.onEnableNotification();
      refresh();
    });
    area.replaceChildren(button);
  };
  refresh();
  return area;
}

/** 알림 설정 화면 (와이어프레임 goal-reminder) */
export function mountReminders(root: HTMLElement, input: RemindersInput): void {
  const preview = el('div');
  const refreshPreview = () => {
    const now = input.now();
    const state = input.state();
    const weekday = nextNotifyWeekday(state, now);
    const remaining = input.remaining(now);
    // 보낼 알림이 없으면 카드 대신 안내를 보인다. (US-2-3/AC-9)
    preview.replaceChildren(
      weekday && remaining > 0
        ? el('div', { className: 'reminder-card' }, ...reminderLines(weekday, state.settings.time, remaining))
        : el('p', { className: 'reminder-note' }, '보낼 알림이 없습니다.'),
    );
  };

  const change = (next: Partial<ReminderSettings>) => {
    const { days, time } = input.state().settings;
    input.onChange({ days, time, ...next });
    refreshPreview();
  };

  const dayButton = (day: string): HTMLButtonElement => {
    const button = el('button', { type: 'button', className: 'day' }, day);
    const press = (pressed: boolean) => button.setAttribute('aria-pressed', String(pressed));
    press(input.state().settings.days.includes(day));
    button.addEventListener('click', () => {
      const { days } = input.state().settings;
      const selected = !days.includes(day);
      change({ days: WEEKDAYS.filter((d) => (d === day ? selected : days.includes(d))) });
      press(selected);
    });
    return button;
  };

  const days = el('div', { className: 'days' }, ...WEEKDAYS.map(dayButton));
  days.setAttribute('role', 'group');
  days.setAttribute('aria-labelledby', 'reminder-days');

  const time = el('input', { type: 'time', id: 'reminder-time', value: input.state().settings.time, required: true });
  time.setAttribute('aria-describedby', 'reminder-zone');
  time.addEventListener('change', () => {
    // 시간을 지우는 중이면 저장하지 않는다.
    if (time.value) change({ time: time.value });
  });
  time.addEventListener('blur', () => {
    if (!time.value) time.value = input.state().settings.time;
  });

  const previewSection = el('section', {}, el('h2', { id: 'reminder-preview', className: 'reminder-preview' }, '알림 미리보기'), preview);
  previewSection.setAttribute('aria-labelledby', 'reminder-preview');
  refreshPreview();

  root.replaceChildren(
    el('h1', {}, '알림 설정'),
    el(
      'div',
      { className: 'reminder-settings' },
      el('h2', { id: 'reminder-days' }, '요일'),
      days,
      el('h2', {}, el('label', { htmlFor: time.id }, '시간')),
      el('div', { className: 'reminder-time' }, time, el('span', { id: 'reminder-zone' }, '내 현지 시간 (서울, UTC+9)')),
      notificationSetting(input),
      previewSection,
      el('p', { className: 'reminder-note' }, '오늘의 미완료 목표가 없으면 알림을 보내지 않습니다.'),
    ),
  );
}
