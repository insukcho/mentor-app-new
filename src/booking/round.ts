import type { Session } from '../data/sessions';

/** 이 멘토와 몇 번째 세션인지 센다. 끝난 세션 수에 1을 더한다. (US 2-4 intent.md "정한 것") */
export function sessionRound(sessions: Session[], mentor: string): number {
  return sessions.filter((session) => session.mentor === mentor).length + 1;
}
