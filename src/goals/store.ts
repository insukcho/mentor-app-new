// 실행 목표 저장. 서버가 없으므로 브라우저 localStorage에 세션 id별로 둔다. (US 2-1 intent.md 제약 · ADR 0001)
import type { KeyValueStorage } from '../booking/store';

/** 세션 하나에 저장하는 목표 수 (US-2-1/AC-6) */
export const MAX_GOALS = 3;

export type SaveResult = { ok: true } | { ok: false; reason: 'empty' | 'full' };

const KEY = 'mentoring.sessionGoals';

export function createGoalStore(storage: KeyValueStorage) {
  const readAll = (): Record<string, unknown> => {
    try {
      const value = JSON.parse(storage.getItem(KEY) ?? '{}');
      return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    } catch {
      return {};
    }
  };

  const get = (sessionId: string): string[] => {
    const goals = readAll()[sessionId];
    return Array.isArray(goals) ? goals.filter((goal) => typeof goal === 'string') : [];
  };

  const write = (sessionId: string, goals: string[]): SaveResult => {
    storage.setItem(KEY, JSON.stringify({ ...readAll(), [sessionId]: goals }));
    return { ok: true };
  };

  return {
    /** 세션의 목표를 저장한 순서로 돌려준다. */
    get,
    /** 목표를 맨 뒤에 더한다. 앞뒤 공백은 지운다. */
    add(sessionId: string, text: string): SaveResult {
      const goal = text.trim();
      const goals = get(sessionId);
      if (goals.length >= MAX_GOALS) return { ok: false, reason: 'full' };
      if (!goal) return { ok: false, reason: 'empty' };
      return write(sessionId, [...goals, goal]);
    },
    /** index번째 목표의 문구를 바꾼다. 순서는 그대로 둔다. */
    update(sessionId: string, index: number, text: string): SaveResult {
      const goal = text.trim();
      if (!goal) return { ok: false, reason: 'empty' };
      return write(sessionId, get(sessionId).map((old, i) => (i === index ? goal : old)));
    },
  };
}
