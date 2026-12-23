import { beforeEach, describe, expect, it } from 'vitest';
import { createActionPlanStore } from '../../../src/action-plan/store';
import type { KeyValueStorage } from '../../../src/booking/store';

const KEY = 'mentoring.actionPlan';

function memoryStorage(): KeyValueStorage {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  };
}

// mock-data-dev.md "US 2-2 · 오늘의 목표" fixture
const actionPlan = {
  mentor: 'Mina',
  goals: [
    { id: 'g1', text: '주 1회 아키텍처 문서 작성', done: true, today: false },
    { id: 'g2', text: '사내 코드 리뷰 리드 참여', done: false, today: true },
    { id: 'g3', text: '시스템 설계 책 1장씩 읽기', done: false, today: false },
    { id: 'g4', text: '이력서 프로젝트 3개 정리', done: false, today: false },
  ],
};

describe('createActionPlanStore · 액션 플랜 저장', () => {
  let storage: KeyValueStorage;
  beforeEach(() => {
    storage = memoryStorage();
    storage.setItem(KEY, JSON.stringify(actionPlan));
  });

  it('저장된 액션 플랜을 읽는다', () => {
    expect(createActionPlanStore(storage).get()).toEqual(actionPlan);
  });

  it('저장된 액션 플랜이 없으면 없다', () => {
    const store = createActionPlanStore(memoryStorage());
    expect(store.get()).toBeUndefined();
    expect(store.toggleDone('g1')).toBeUndefined();
  });

  it.each(['{', '[]', '"x"', '{"mentor":"Mina"}'])('저장된 값이 %s처럼 깨져 있으면 없는 것으로 본다', (value) => {
    storage.setItem(KEY, value);
    expect(createActionPlanStore(storage).get()).toBeUndefined();
  });

  // AC: US-2-2/AC-2 (단위)
  it('toggleDone은 그 목표만 완료로 바꾸고 저장한다', () => {
    const updated = createActionPlanStore(storage).toggleDone('g2');
    expect(updated?.goals.map((g) => g.done)).toEqual([true, true, false, false]);
    expect(createActionPlanStore(storage).get()).toEqual(updated);
  });

  // AC: US-2-2/AC-3 (단위)
  it('toggleDone을 두 번 부르면 처음으로 돌아간다', () => {
    const store = createActionPlanStore(storage);
    store.toggleDone('g2');
    expect(store.toggleDone('g2')).toEqual(actionPlan);
  });

  // AC: US-2-2/AC-4 (단위)
  it('moveToToday는 이미 있던 오늘의 목표를 그대로 두고 저장한다', () => {
    const updated = createActionPlanStore(storage).moveToToday('g3');
    expect(updated?.goals.filter((g) => g.today).map((g) => g.id)).toEqual(['g2', 'g3']);
    expect(createActionPlanStore(storage).get()).toEqual(updated);
  });

  it('없는 id면 아무 목표도 바꾸지 않는다', () => {
    expect(createActionPlanStore(storage).toggleDone('g9')).toEqual(actionPlan);
  });
});
