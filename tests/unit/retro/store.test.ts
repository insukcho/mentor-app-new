import { beforeEach, describe, expect, it } from 'vitest';
import type { KeyValueStorage } from '../../../src/storage';
import { canShareRetro, createRetroStore, emptyRetroDraft } from '../../../src/retro/store';

function memoryStorage(): KeyValueStorage {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  };
}

const plan = { mentor: 'Mina', endedAt: '2026-11-30T23:59+09:00', goals: 5, done: 4 };
const draft = { beforeAfter: '설계 문서를 먼저 씁니다.', satisfaction: 5, message: '' };
const T1 = new Date('2026-12-07T19:00+09:00');
const T2 = new Date('2026-12-07T19:05+09:00');

describe('canShareRetro · 공유 가능 여부', () => {
  // AC: US-2-4/AC-2 (단위)
  it('비어 있거나, 만족도가 없거나, 회고가 공백뿐이면 공유할 수 없다', () => {
    expect(canShareRetro(emptyRetroDraft())).toBe(false);
    expect(canShareRetro({ beforeAfter: '회고', message: '' })).toBe(false);
    expect(canShareRetro({ ...draft, beforeAfter: '   ' })).toBe(false);
  });

  it('전하는 말이 비어 있어도 회고와 만족도가 있으면 공유할 수 있다', () => {
    expect(canShareRetro(draft)).toBe(true);
  });
});

describe('createRetroStore · 회고 저장', () => {
  let storage: KeyValueStorage;
  beforeEach(() => {
    storage = memoryStorage();
  });

  it('저장한 적이 없으면 없다', () => {
    expect(createRetroStore(storage).get(plan)).toBeUndefined();
  });

  // AC: US-2-4/AC-4 (단위)
  it('임시 저장한 회고는 공유한 것이 아니다', () => {
    const store = createRetroStore(storage);
    store.save(plan, draft, T1);
    expect(store.get(plan)).toMatchObject({ draft, savedAt: T1.toISOString() });
    expect(store.sharedWith('Mina')).toBeUndefined();
  });

  // AC: US-2-4/AC-3 (단위)
  it('공유하면 달성률과 공유 시각을 함께 저장한다', () => {
    createRetroStore(storage).share(plan, draft, T1);
    expect(createRetroStore(storage).sharedWith('Mina')).toEqual({ ...draft, rate: 80, sharedAt: T1.toISOString() });
  });

  it('공유 조건을 채우지 못하면 임시 저장만 한다', () => {
    const store = createRetroStore(storage);
    store.share(plan, { beforeAfter: '회고', message: '' }, T1);
    expect(store.sharedWith('Mina')).toBeUndefined();
  });

  // AC: US-2-4/AC-5 (단위)
  it('공유한 뒤 고쳐 저장해도 공유한 내용은 다시 공유하기 전까지 그대로다', () => {
    const store = createRetroStore(storage);
    store.share(plan, draft, T1);
    store.save(plan, { ...draft, satisfaction: 3 }, T2);
    expect(store.sharedWith('Mina')?.satisfaction).toBe(5);
    store.share(plan, { ...draft, satisfaction: 3 }, T2);
    expect(store.sharedWith('Mina')?.satisfaction).toBe(3);
  });

  it('다른 액션 플랜의 회고는 보여 주지 않는다', () => {
    const store = createRetroStore(storage);
    store.share(plan, draft, T1);
    expect(store.get({ ...plan, endedAt: '2026-12-31T23:59+09:00' })).toBeUndefined();
    expect(store.sharedWith('Hana')).toBeUndefined();
  });

  it.each(['{', 'null', '[]'])('저장된 값이 %s이면 없는 것으로 본다', (value) => {
    storage.setItem('mentoring.retro', value);
    expect(createRetroStore(storage).get(plan)).toBeUndefined();
  });
});
