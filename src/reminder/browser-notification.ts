// 브라우저가 앱 화면 밖에 띄우는 알림. 앱이 브라우저에 열려 있을 때만 뜬다. (US 2-3 intent.md)
import type { ReminderListener } from './scheduler';

/** 브라우저 알림 권한. 브라우저 알림을 지원하지 않으면 없다. (US-2-3/AC-12) */
export function notificationPermission(): NotificationPermission | undefined {
  return 'Notification' in window ? Notification.permission : undefined;
}

/** 권한을 묻는다. 크리스가 버튼을 탭했을 때만 부른다. (US-2-3/AC-11) */
export async function requestNotificationPermission(): Promise<void> {
  await Notification.requestPermission();
}

export type BrowserNotificationInput = {
  /** 알림 시각을 발행하는 쪽에 구독한다. */
  subscribe: (listener: ReminderListener) => void;
  /** 완료하지 않은 오늘의 목표 수 */
  remaining: (now: Date) => number;
  /** 알림의 문구 */
  text: (weekday: string, time: string, remaining: number) => { when: string; message: string };
  /** 브라우저 알림을 탭하면 부른다. */
  onOpen: () => void;
};

/** 알림 시각을 구독해 브라우저 알림을 띄운다. 권한이 없으면 띄우지 않는다. 알림을 닫는 함수를 돌려준다. (US-2-3/AC-12 ~ AC-14) */
export function mountBrowserNotification(input: BrowserNotificationInput): { close: () => void } {
  let shown: { date: string; notification: Notification } | undefined;

  const close = () => {
    shown?.notification.close();
    shown = undefined;
  };

  const show = (date: string, { when, message }: { when: string; message: string }) => {
    close();
    try {
      const notification = new Notification(message, { body: when });
      notification.onclick = () => {
        window.focus();
        close();
        input.onOpen();
      };
      shown = { date, notification };
    } catch (error) {
      // 권한이 있어도 막는 브라우저(안드로이드 Chrome)에서는 알림 배너만 보인다. (plan.md 결정)
      console.warn('브라우저 알림을 띄울 수 없다', error);
    }
  };

  input.subscribe((event) => {
    if (event.type === 'due') {
      const remaining = input.remaining(event.now);
      if (remaining > 0 && notificationPermission() === 'granted') show(event.date, input.text(event.weekday, event.time, remaining));
    } else if (shown && (shown.date !== event.date || input.remaining(event.now) === 0)) {
      close();
    }
  });

  // 앱을 떠난 뒤 남은 브라우저 알림은 탭해도 앱을 열 수 없으므로 닫는다. (plan.md 결정)
  window.addEventListener('pagehide', close);

  return { close };
}
