// 브라우저가 앱 화면 밖에 띄우는 알림. 앱이 브라우저에 열려 있을 때만 뜬다. (US 2-3 intent.md)

/** 브라우저 알림 권한. 브라우저 알림을 지원하지 않으면 없다. (US-2-3/AC-12) */
export function notificationPermission(): NotificationPermission | undefined {
  return 'Notification' in window ? Notification.permission : undefined;
}

/** 권한을 묻는다. 크리스가 버튼을 탭했을 때만 부른다. (US-2-3/AC-11) */
export async function requestNotificationPermission(): Promise<void> {
  await Notification.requestPermission();
}
