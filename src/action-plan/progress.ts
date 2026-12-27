import type { ActionPlan } from './store';

export type Progress = { done: number; total: number; percent: number };

/** 완료한 수를 백분율로 바꾼다. 목표가 없으면 0이다. */
export function percentOf(done: number, total: number): number {
  return total ? Math.round((done / total) * 100) : 0;
}

/** 달성률을 계산한다. 오늘의 목표만이 아니라 액션 플랜의 전체 목표를 센다. */
export function progress(plan: ActionPlan): Progress {
  const total = plan.goals.length;
  const done = plan.goals.filter((goal) => goal.done).length;
  return { done, total, percent: percentOf(done, total) };
}
