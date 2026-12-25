// 액션 플랜 저장. 서버가 없으므로 브라우저 localStorage에 둔다. (US 2-2 intent.md "정한 것" · ADR 0001)
import type { KeyValueStorage } from '../booking/store';

export type Goal = {
  id: string;
  text: string;
  done: boolean;
  /** 멘티가 고른 오늘의 목표인지 표시한다. 날짜가 바뀌어도 남는다. */
  today: boolean;
  /** 시작일. "2026-12-14". 기간을 정하지 않은 목표에는 없다. (US 2-3) */
  from?: string;
  /** 마감일. "2026-12-20" */
  due?: string;
};

export type ActionPlan = {
  /** 조언한 멘토 이름 */
  mentor: string;
  goals: Goal[];
};

const KEY = 'mentoring.actionPlan';

export function createActionPlanStore(storage: KeyValueStorage) {
  const read = (): ActionPlan | undefined => {
    try {
      const value = JSON.parse(storage.getItem(KEY) ?? 'null');
      return value && typeof value.mentor === 'string' && Array.isArray(value.goals) ? value : undefined;
    } catch {
      return undefined;
    }
  };

  /** id가 같은 목표만 바꿔 저장하고, 저장한 액션 플랜을 돌려준다. */
  const updateGoal = (id: string, change: (goal: Goal) => Goal): ActionPlan | undefined => {
    const plan = read();
    if (!plan) return undefined;
    const next = { ...plan, goals: plan.goals.map((goal) => (goal.id === id ? change(goal) : goal)) };
    storage.setItem(KEY, JSON.stringify(next));
    return next;
  };

  return {
    get: read,
    /** 완료를 켜거나 끈다. (US-2-2/AC-2 · AC-3) */
    toggleDone(id: string): ActionPlan | undefined {
      return updateGoal(id, (goal) => ({ ...goal, done: !goal.done }));
    },
    /** 오늘의 목표로 옮긴다. 이미 있던 오늘의 목표는 그대로 둔다. (US-2-2/AC-4) */
    moveToToday(id: string): ActionPlan | undefined {
      return updateGoal(id, (goal) => ({ ...goal, today: true }));
    },
  };
}
