import { describe, expect, it } from 'vitest';
import type { KeyValueStorage } from '../../../src/storage';
import { finalRate, readEndedPlan } from '../../../src/retro/ended-plan';

const plan = { mentor: 'Mina', endedAt: '2026-11-30T23:59+09:00', goals: 5, done: 4 };
const storageWith = (value: string | null): KeyValueStorage => ({ getItem: () => value, setItem: () => {} });
const stored = storageWith(JSON.stringify(plan));

describe('readEndedPlan · 끝난 액션 플랜 읽기', () => {
  // AC: US-2-4/AC-6 (단위)
  it('끝나기 전에는 없다', () => {
    expect(readEndedPlan(stored, new Date('2026-11-30T23:58+09:00'))).toBeUndefined();
  });

  it('정확히 endedAt부터 끝난 것이다', () => {
    expect(readEndedPlan(stored, new Date('2026-11-30T14:59Z'))).toEqual(plan);
  });

  it.each([null, '{', 'null', '[]', '{"mentor":"Mina"}'])('저장한 값이 %s이면 없다', (value) => {
    expect(readEndedPlan(storageWith(value), new Date('2026-12-07T19:00+09:00'))).toBeUndefined();
  });
});

describe('finalRate · 최종 달성률', () => {
  // AC: US-2-4/AC-1 (단위)
  it('5개 중 4개는 80%다', () => {
    expect(finalRate(plan)).toBe(80);
  });

  it('목표가 없으면 0%다', () => {
    expect(finalRate({ ...plan, goals: 0, done: 0 })).toBe(0);
  });
});
