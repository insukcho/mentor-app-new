// 끝난 액션 플랜. fixture의 endedPlan을 localStorage에 두고 앱은 읽기만 한다. (US 2-4 plan.md 결정)
import { percentOf } from '../action-plan/progress';
import { readJson, type KeyValueStorage } from '../storage';

export type EndedPlan = {
  mentor: string;
  /** 액션 플랜이 끝나는 시각(서울 +09:00로 적는다) */
  endedAt: string;
  /** 전체 목표 수 */
  goals: number;
  /** 완료한 목표 수 */
  done: number;
};

const KEY = 'mentoring.endedPlan';

/** 기간이 끝난 액션 플랜을 읽는다. 없거나 아직 끝나지 않았으면 undefined다. 정확히 endedAt이면 끝난 것이다. (US-2-4/AC-6) */
export function readEndedPlan(storage: KeyValueStorage, now: Date): EndedPlan | undefined {
  const value = readJson(storage, KEY) as Partial<EndedPlan> | null | undefined;
  const valid =
    value &&
    typeof value.mentor === 'string' &&
    typeof value.endedAt === 'string' &&
    typeof value.goals === 'number' &&
    typeof value.done === 'number';
  return valid && now.getTime() >= Date.parse(value.endedAt!) ? (value as EndedPlan) : undefined;
}

/** 최종 달성률(%) (US-2-4/AC-1) */
export function finalRate(plan: EndedPlan): number {
  return percentOf(plan.done, plan.goals);
}
