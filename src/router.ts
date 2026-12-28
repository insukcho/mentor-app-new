// 라이브러리 없이 History API로 만든 라우터다. (ADR 0001 · US 1-2 plan.md)

export type Route =
  | { name: 'search' }
  | { name: 'profile'; mentorName: string }
  | { name: 'booking'; mentorName: string }
  | { name: 'bookingComplete'; bookingId: string }
  | { name: 'questionnaire'; bookingId: string }
  | { name: 'home' }
  | { name: 'reminders' }
  | { name: 'retro' }
  | { name: 'sessionGoals'; sessionId: string };

/** 화면을 바꿀 때 history에 남기는 상태. 멘토 찾기에서 왔는지 표시한다. */
export type HistoryState = { fromSearch?: boolean } | null;

/** 앱을 제공하는 하위 경로. vite.config.ts의 base에서 끝의 /를 뺀 값이다. (예: /mentor-app-new) */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

/** 앱 경로(/mentors)를 브라우저 주소(/mentor-app-new/mentors)로 바꾼다. 링크의 href에는 이 값을 쓴다. */
export function toUrl(path: string): string {
  return BASE + path;
}

/** 브라우저 주소의 pathname을 앱 경로로 바꾼다. 앱의 하위 경로 밖이면 undefined다. */
export function toPath(pathname: string): string | undefined {
  if (pathname === BASE) return '/';
  return pathname.startsWith(`${BASE}/`) ? pathname.slice(BASE.length) : undefined;
}

const HOME = /^\/home\/?$/;
const REMINDERS = /^\/reminders\/?$/;
const RETRO = /^\/retro\/?$/;
const PROFILE = /^\/mentors\/([^/]+)\/?$/;
const BOOKING = /^\/mentors\/([^/]+)\/booking\/?$/;
const QUESTIONNAIRE = /^\/bookings\/([^/]+)\/questionnaire\/?$/;
const BOOKING_COMPLETE = /^\/bookings\/([^/]+)\/?$/;
const SESSION_GOALS = /^\/sessions\/([^/]+)\/?$/;

/** 앱 경로를 화면으로 바꾼다. 알 수 없는 경로는 모두 멘토 찾기로 본다. */
export function matchRoute(pathname: string): Route {
  if (HOME.test(pathname)) return { name: 'home' };
  if (REMINDERS.test(pathname)) return { name: 'reminders' };
  if (RETRO.test(pathname)) return { name: 'retro' };
  const profile = PROFILE.exec(pathname);
  if (profile) return { name: 'profile', mentorName: decodeURIComponent(profile[1]) };
  const booking = BOOKING.exec(pathname);
  if (booking) return { name: 'booking', mentorName: decodeURIComponent(booking[1]) };
  const questionnaire = QUESTIONNAIRE.exec(pathname);
  if (questionnaire) return { name: 'questionnaire', bookingId: decodeURIComponent(questionnaire[1]) };
  const complete = BOOKING_COMPLETE.exec(pathname);
  if (complete) return { name: 'bookingComplete', bookingId: decodeURIComponent(complete[1]) };
  const session = SESSION_GOALS.exec(pathname);
  if (session) return { name: 'sessionGoals', sessionId: decodeURIComponent(session[1]) };
  return { name: 'search' };
}

export function profilePath(mentorName: string): string {
  return `/mentors/${encodeURIComponent(mentorName)}`;
}

export function bookingPath(mentorName: string): string {
  return `${profilePath(mentorName)}/booking`;
}

export function bookingCompletePath(bookingId: string): string {
  return `/bookings/${encodeURIComponent(bookingId)}`;
}

export function questionnairePath(bookingId: string): string {
  return `${bookingCompletePath(bookingId)}/questionnaire`;
}

let renderRoute: () => void = () => {};

/** 앱 경로로 주소를 바꾸고 화면을 다시 그린다. */
export function navigate(path: string, state: HistoryState = null): void {
  history.pushState(state, '', toUrl(path));
  renderRoute();
}

/** 지금 주소를 바꾸되 history에 남기지 않고 화면을 다시 그린다. */
export function redirect(path: string): void {
  history.replaceState(null, '', toUrl(path));
  renderRoute();
}

/**
 * 라우터를 시작한다.
 * - 앱 안의 링크를 누르면 새로 읽지 않고 navigate로 화면을 바꾼다.
 * - 브라우저 뒤로·앞으로 가기(popstate)에서 화면을 다시 그린다.
 */
export function startRouter(render: () => void): void {
  renderRoute = render;
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest('a');
    if (!link || link.origin !== location.origin || link.target) return;
    const path = toPath(link.pathname);
    if (path === undefined) return;
    event.preventDefault();
    navigate(path + link.search, link.dataset.fromSearch ? { fromSearch: true } : null);
  });
  window.addEventListener('popstate', render);
  render();
}
