import { beforeEach, describe, expect, it } from 'vitest';
import type { KeyValueStorage } from '../../../src/booking/store';
import { createGoalStore } from '../../../src/goals/store';

function memoryStorage(): KeyValueStorage {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  };
}

const sessionGoalsFull = ['이력서 프로젝트 3개 정리', '시스템 설계 책 1장씩 읽기', '사내 코드 리뷰 리드 참여'];
const [GOAL] = sessionGoalsFull;

describe('createGoalStore · 실행 목표 저장', () => {
  let storage: KeyValueStorage;
  let store: ReturnType<typeof createGoalStore>;
  beforeEach(() => {
    storage = memoryStorage();
    store = createGoalStore(storage);
  });
  const addAll = () => sessionGoalsFull.forEach((goal) => store.add('s-101', goal));

  it('저장한 적이 없으면 빈 목록이다', () => {
    expect(store.get('s-101')).toEqual([]);
  });

  // AC: US-2-1/AC-1 (단위)
  it('앞뒤 공백을 지우고 저장한다', () => {
    expect(store.add('s-101', `  ${GOAL} `)).toEqual({ ok: true });
    expect(store.get('s-101')).toEqual([GOAL]);
  });

  // AC: US-2-1/AC-2 (단위)
  it('저장소를 새로 만들어도 목표가 남는다', () => {
    store.add('s-101', GOAL);
    expect(createGoalStore(storage).get('s-101')).toEqual([GOAL]);
  });

  // AC: US-2-1/AC-3 (단위)
  it.each(['', '   '])('빈 목표("%s")는 저장하지 않는다', (text) => {
    expect(store.add('s-101', text)).toEqual({ ok: false, reason: 'empty' });
    expect(store.get('s-101')).toEqual([]);
  });

  // AC: US-2-1/AC-4 (단위)
  it('목표를 고쳐도 순서는 그대로다', () => {
    addAll();
    expect(store.update('s-101', 1, ' 시스템 설계 책 2장씩 읽기 ')).toEqual({ ok: true });
    expect(store.get('s-101')).toEqual([GOAL, '시스템 설계 책 2장씩 읽기', sessionGoalsFull[2]]);
  });

  // AC: US-2-1/AC-5 (단위)
  it.each(['', '   '])('빈 문구("%s")로 고치지 않는다', (text) => {
    store.add('s-101', GOAL);
    expect(store.update('s-101', 0, text)).toEqual({ ok: false, reason: 'empty' });
    expect(store.get('s-101')).toEqual([GOAL]);
  });

  // AC: US-2-1/AC-6 (단위)
  it('목표 3개는 저장하고 네 번째 목표는 거부한다', () => {
    addAll();
    expect(store.get('s-101')).toEqual(sessionGoalsFull);
    expect(store.add('s-101', '네 번째 목표')).toEqual({ ok: false, reason: 'full' });
    expect(store.get('s-101')).toEqual(sessionGoalsFull);
  });

  it('세션 id마다 따로 저장한다', () => {
    store.add('s-101', GOAL);
    store.add('s-102', '다른 세션 목표');
    expect(store.get('s-101')).toEqual([GOAL]);
    expect(store.get('s-102')).toEqual(['다른 세션 목표']);
  });

  it.each(['{', '[]', 'null', '{"s-101":"목표"}'])('저장된 값이 깨져 있으면(%s) 빈 목록으로 본다', (value) => {
    storage.setItem('mentoring.sessionGoals', value);
    expect(store.get('s-101')).toEqual([]);
  });
});
