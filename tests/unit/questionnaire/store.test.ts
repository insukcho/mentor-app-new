import { beforeEach, describe, expect, it } from 'vitest';
import type { KeyValueStorage } from '../../../src/storage';
import { canShare, createQuestionnaireStore, emptyDraft } from '../../../src/questionnaire/store';

function memoryStorage(): KeyValueStorage {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  };
}

const draft = {
  role: '빅테크 2년차 백엔드 · Java, Spring, AWS',
  concern: '시니어 백엔드로 가려면 지금 무엇에 집중해야 할지 모르겠어요.',
  questions: ['시스템 설계는 어떻게 공부하셨나요?', '2년차에 꼭 해 봐야 할 경험은 무엇인가요?'],
};
const T1 = new Date('2026-12-07T19:00+09:00');
const T2 = new Date('2026-12-07T19:05+09:00');

describe('canShare · 공유 가능 여부', () => {
  // AC: US-1-4/AC-2 (단위)
  it('비어 있으면 공유할 수 없다', () => {
    expect(canShare(emptyDraft())).toBe(false);
  });
  it('직무와 고민만 있으면 공유할 수 없다', () => {
    expect(canShare({ ...emptyDraft(), role: 'a', concern: 'b' })).toBe(false);
  });
  it('질문이 공백뿐이면 공유할 수 없다', () => {
    expect(canShare({ role: 'a', concern: 'b', questions: ['  ', '', ''] })).toBe(false);
  });
  it('직무 · 고민 · 질문 1개가 있으면 공유할 수 있다', () => {
    expect(canShare({ role: 'a', concern: 'b', questions: ['q', '', ''] })).toBe(true);
  });
});

describe('createQuestionnaireStore · 질문지 저장', () => {
  let storage: KeyValueStorage;
  beforeEach(() => {
    storage = memoryStorage();
  });

  it('저장한 적이 없으면 없다', () => {
    expect(createQuestionnaireStore(storage).get('b-201')).toBeUndefined();
  });

  // AC: US-1-4/AC-3 (단위)
  it('임시 저장은 질문을 3칸으로 채우고 공유 시각을 두지 않는다', () => {
    const saved = createQuestionnaireStore(storage).save('b-201', draft, T1);
    expect(saved.questions).toEqual([...draft.questions, '']);
    expect(saved.savedAt).toBe(T1.toISOString());
    expect(saved.sharedAt).toBeUndefined();
  });

  // AC: US-1-4/AC-1 (단위)
  it('공유하면 공유 시각이 생기고 다시 읽을 수 있다', () => {
    const store = createQuestionnaireStore(storage);
    store.share('b-201', draft, T1);
    expect(createQuestionnaireStore(storage).get('b-201')?.sharedAt).toBe(T1.toISOString());
  });

  // AC: US-1-4/AC-4 (단위)
  it('공유한 뒤 임시 저장해도 공유 시각은 그대로다', () => {
    const store = createQuestionnaireStore(storage);
    store.share('b-201', draft, T1);
    const saved = store.save('b-201', { ...draft, questions: [...draft.questions, '새 질문'] }, T2);
    expect(saved.sharedAt).toBe(T1.toISOString());
    expect(saved.savedAt).toBe(T2.toISOString());
    expect(saved.questions[2]).toBe('새 질문');
  });

  // AC: US-2-4/AC-7 (단위)
  it('불러오기를 켠 것은 저장하고, 끄면 필드를 두지 않는다', () => {
    const store = createQuestionnaireStore(storage);
    store.share('b-201', { ...draft, attachRetro: true }, T1);
    expect(store.get('b-201')?.attachRetro).toBe(true);
    store.save('b-201', { ...draft, attachRetro: false }, T2);
    expect(store.get('b-201')).not.toHaveProperty('attachRetro');
  });

  it('예약 id마다 따로 저장한다', () => {
    const store = createQuestionnaireStore(storage);
    store.save('b-201', draft, T1);
    expect(store.get('b-202')).toBeUndefined();
  });

  it('저장된 값이 깨져 있어도 없는 것으로 본다', () => {
    storage.setItem('mentoring.questionnaires', '{');
    expect(createQuestionnaireStore(storage).get('b-201')).toBeUndefined();
  });

  it.each(['[]', 'null'])('저장된 값의 형태가 다르면(%s) 없는 것으로 본다', (value) => {
    storage.setItem('mentoring.questionnaires', value);
    expect(createQuestionnaireStore(storage).get('b-201')).toBeUndefined();
  });
});
