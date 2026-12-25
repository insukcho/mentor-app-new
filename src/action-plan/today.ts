import { isActiveOn } from '../reminder/schedule';
import type { ActionPlan, Goal } from './store';

/** 오늘의 목표인지 판단한다. 멘티가 오늘로 골랐거나 오늘이 기간 안이면 오늘의 목표다. (US-2-3/AC-10) */
export function isTodayGoal(goal: Goal, now: Date): boolean {
  const { today, from, due } = goal;
  return today || (from !== undefined && due !== undefined && isActiveOn({ from, due }, now));
}

/** 완료하지 않은 오늘의 목표 수. 액션 플랜이 없으면 0이다. (US-2-3/AC-1) */
export function remainingToday(plan: ActionPlan | undefined, now: Date): number {
  return plan?.goals.filter((goal) => !goal.done && isTodayGoal(goal, now)).length ?? 0;
}
