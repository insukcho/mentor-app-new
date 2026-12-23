import { describe, expect, it } from 'vitest';
import { progress } from '../../../src/action-plan/progress';

const plan = (...done: boolean[]) => ({
  mentor: 'Mina',
  goals: done.map((d, i) => ({ id: `g${i + 1}`, text: `목표 ${i + 1}`, done: d, today: false })),
});

describe('progress · 액션 플랜 달성률', () => {
  // AC: US-2-2/AC-1 (단위)
  it('4개 중 1개를 완료하면 25%다', () => {
    expect(progress(plan(true, false, false, false))).toEqual({ done: 1, total: 4, percent: 25 });
  });

  // AC: US-2-2/AC-2 (단위)
  it('4개 중 2개를 완료하면 50%다', () => {
    expect(progress(plan(true, true, false, false))).toEqual({ done: 2, total: 4, percent: 50 });
  });

  it('나누어떨어지지 않으면 반올림한다', () => {
    expect(progress(plan(true, false, false)).percent).toBe(33);
    expect(progress(plan(true, true, false)).percent).toBe(67);
  });

  it('목표가 없으면 0%다', () => {
    expect(progress(plan())).toEqual({ done: 0, total: 0, percent: 0 });
  });
});
