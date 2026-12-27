// 성장 회고 저장. 서버가 없으므로 브라우저 localStorage에 하나만 둔다. (US 2-4 plan.md 결정)
import { readJson, type KeyValueStorage } from '../storage';
import { finalRate, type EndedPlan } from './ended-plan';

export type RetroDraft = {
  /** 업무 적용 회고 (Before & After) */
  beforeAfter: string;
  /** 만족도 1~5점. 고르지 않았으면 없다. */
  satisfaction?: number;
  /** 멘토에게 전하는 말 (선택) */
  message: string;
};

/** 멘토에게 공유한 내용. 질문지는 이 값만 읽는다. */
export type SharedRetro = RetroDraft & {
  satisfaction: number;
  /** 공유할 때의 최종 달성률(%) */
  rate: number;
  /** 공유한 시각(UTC ISO) */
  sharedAt: string;
};

export type Retro = {
  /** 회고를 쓴 액션 플랜. 다른 액션 플랜의 회고를 보여 주지 않으려고 함께 저장한다. */
  mentor: string;
  endedAt: string;
  draft: RetroDraft;
  /** 마지막으로 임시 저장한 시각(UTC ISO) */
  savedAt: string;
  /** 공유한 적이 없으면 없다. */
  shared?: SharedRetro;
};

const KEY = 'mentoring.retro';

export const emptyRetroDraft = (): RetroDraft => ({ beforeAfter: '', message: '' });

/** 업무 적용 회고와 만족도를 채워야 공유할 수 있다. (US-2-4/AC-2) */
export function canShareRetro(draft: RetroDraft): boolean {
  return Boolean(draft.beforeAfter.trim() && draft.satisfaction);
}

export function createRetroStore(storage: KeyValueStorage) {
  const read = (): Retro | undefined => {
    const value = readJson(storage, KEY) as Partial<Retro> | null | undefined;
    return value && typeof value.mentor === 'string' && value.draft ? (value as Retro) : undefined;
  };

  /** 이 액션 플랜의 회고를 읽는다. 다른 액션 플랜의 회고는 없는 것으로 본다. */
  const get = (plan: EndedPlan): Retro | undefined => {
    const retro = read();
    return retro && retro.mentor === plan.mentor && retro.endedAt === plan.endedAt ? retro : undefined;
  };

  const write = (retro: Retro): Retro => {
    storage.setItem(KEY, JSON.stringify(retro));
    return retro;
  };

  const base = (plan: EndedPlan, draft: RetroDraft, now: Date) => ({
    mentor: plan.mentor,
    endedAt: plan.endedAt,
    draft,
    savedAt: now.toISOString(),
  });

  return {
    get,
    /** 이 멘토에게 공유한 회고. 임시 저장만 한 회고는 돌려주지 않는다. (US-2-4/AC-8) */
    sharedWith(mentor: string): SharedRetro | undefined {
      const retro = read();
      return retro?.mentor === mentor ? retro.shared : undefined;
    },
    /** 임시 저장한다. 공유한 내용은 그대로 둔다. (US-2-4/AC-4 · AC-5) */
    save(plan: EndedPlan, draft: RetroDraft, now: Date): Retro {
      const shared = get(plan)?.shared;
      return write({ ...base(plan, draft, now), ...(shared ? { shared } : {}) });
    },
    /** 저장하고 멘토에게 공유한다. 공유 조건을 채우지 못하면 임시 저장만 한다. (US-2-4/AC-3) */
    share(plan: EndedPlan, draft: RetroDraft, now: Date): Retro {
      if (!canShareRetro(draft)) return this.save(plan, draft, now);
      const shared: SharedRetro = { ...draft, satisfaction: draft.satisfaction!, rate: finalRate(plan), sharedAt: now.toISOString() };
      return write({ ...base(plan, draft, now), shared });
    },
  };
}
