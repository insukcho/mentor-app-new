import { isReminderDue, seoulClock, type ReminderState } from './schedule';

const CHECK_INTERVAL = 1000;

export type ReminderEvent =
  /** 시각을 확인할 때마다 발행한다. */
  | { type: 'tick'; now: Date; date: string }
  /** 알릴 차례가 되면 그날 한 번 발행한다. 같은 확인의 tick 다음에 온다. */
  | { type: 'due'; now: Date; date: string; weekday: string; time: string };

export type ReminderListener = (event: ReminderEvent) => void;

export type ReminderSchedulerInput = {
  state: () => ReminderState;
  /** 그날의 알림을 확인한 것으로 저장한다. */
  onChecked: (date: string) => void;
};

/** 알림 시각을 판단해 구독자에게 발행한다. 누가 구독하는지, 알림을 어떻게 보이는지는 모른다. (US-2-3/AC-1 · AC-5 ~ AC-8) */
export function createReminderScheduler(input: ReminderSchedulerInput) {
  const listeners: ReminderListener[] = [];
  const publish = (event: ReminderEvent) => listeners.forEach((listener) => listener(event));

  const check = () => {
    const now = new Date();
    const { date, weekday } = seoulClock(now);
    publish({ type: 'tick', now, date });
    const state = input.state();
    if (!isReminderDue(state, now)) return;
    // 남은 목표가 없어도 그날은 확인한 것으로 본다. (US-2-3/AC-5 · plan.md 결정)
    input.onChecked(date);
    publish({ type: 'due', now, date, weekday, time: state.settings.time });
  };

  return {
    subscribe(listener: ReminderListener): void {
      listeners.push(listener);
    },
    /** 바로 한 번 확인하고, 앱이 열려 있는 동안 주기적으로 확인한다. 첫 발행을 놓치지 않게 구독한 뒤에 부른다. */
    start(): void {
      check();
      setInterval(check, CHECK_INTERVAL);
    },
  };
}
