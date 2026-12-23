// 끝난 상담 세션 목 데이터. mock-data-dev.md "US 2-1 · 실행 목표 기록" fixture와 같은 값을 쓴다.
import type { Mode } from '../booking/store';

export type Session = {
  id: string;
  mentor: string;
  /** 시각(서울 +09:00로 적는다) */
  at: string;
  mode: Mode;
  /** 목표는 끝난 세션에만 기록하므로 끝난 세션만 둔다. */
  status: 'COMPLETED';
};

export const sessions: Session[] = [
  { id: 's-101', mentor: 'Mina', at: '2026-11-03T19:00+09:00', mode: 'online', status: 'COMPLETED' },
];
