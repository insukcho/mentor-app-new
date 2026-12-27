// 사전 질문지 저장. 서버가 없으므로 브라우저 localStorage에 예약 id별로 둔다. (US 1-4 intent.md "정한 것" · ADR 0001)
import { readJson, type KeyValueStorage } from '../storage';

/** 핵심 질문 입력칸 수 */
export const QUESTION_COUNT = 3;

export type QuestionnaireDraft = {
  /** 현재 직무 · 기술 스택 */
  role: string;
  /** 가장 해결하고 싶은 커리어 고민 */
  concern: string;
  /** 멘토에게 묻고 싶은 핵심 질문. 항상 3칸이다. */
  questions: string[];
  /** 이전 액션 플랜의 달성률과 회고 요약을 불러올지 정한다. 없으면 꺼진 것이다. (US 2-4) */
  attachRetro?: boolean;
};

export type Questionnaire = QuestionnaireDraft & {
  /** 마지막으로 저장한 시각(UTC ISO) */
  savedAt: string;
  /** 멘토에게 공유한 시각. 공유한 적이 없으면 없다. */
  sharedAt?: string;
};

const KEY = 'mentoring.questionnaires';

export const emptyDraft = (): QuestionnaireDraft => ({ role: '', concern: '', questions: Array<string>(QUESTION_COUNT).fill('') });

/** 공유할 수 있는지 판단한다. 직무 · 고민과 질문 1개 이상이 있어야 한다. (US-1-4/AC-2) */
export function canShare(draft: QuestionnaireDraft): boolean {
  return Boolean(draft.role.trim() && draft.concern.trim() && draft.questions.some((q) => q.trim()));
}

export function createQuestionnaireStore(storage: KeyValueStorage) {
  const readAll = (): Record<string, Questionnaire> => {
    const value = readJson(storage, KEY);
    return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, Questionnaire>) : {};
  };

  const normalize = (draft: QuestionnaireDraft): QuestionnaireDraft => ({
    role: draft.role,
    concern: draft.concern,
    questions: Array.from({ length: QUESTION_COUNT }, (_, i) => draft.questions[i] ?? ''),
    ...(draft.attachRetro ? { attachRetro: true } : {}),
  });

  const write = (bookingId: string, value: Questionnaire): Questionnaire => {
    storage.setItem(KEY, JSON.stringify({ ...readAll(), [bookingId]: value }));
    return value;
  };

  return {
    get(bookingId: string): Questionnaire | undefined {
      return readAll()[bookingId];
    },
    /** 임시 저장한다. 이미 공유했다면 공유 시각은 그대로 둔다. */
    save(bookingId: string, draft: QuestionnaireDraft, now: Date): Questionnaire {
      const sharedAt = readAll()[bookingId]?.sharedAt;
      return write(bookingId, { ...normalize(draft), savedAt: now.toISOString(), ...(sharedAt ? { sharedAt } : {}) });
    },
    /** 저장하고 멘토에게 공유한 것으로 표시한다. */
    share(bookingId: string, draft: QuestionnaireDraft, now: Date): Questionnaire {
      return write(bookingId, { ...normalize(draft), savedAt: now.toISOString(), sharedAt: now.toISOString() });
    },
  };
}
