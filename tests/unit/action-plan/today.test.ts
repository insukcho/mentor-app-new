import { describe, expect, it } from 'vitest';
import type { ActionPlan } from '../../../src/action-plan/store';
import { isTodayGoal, remainingToday } from '../../../src/action-plan/today';
import { goals } from '../../fixtures/goals';

const now = new Date('2026-12-16T21:30:00+09:00');
const plan: ActionPlan = { mentor: 'Mina', goals: goals.map(({ title, ...goal }) => ({ ...goal, text: title, today: false })) };

describe('isTodayGoal · 오늘의 목표인지 판단한다', () => {
  it('오늘이 기간 안인 목표만 오늘의 목표다', () => {
    const ids = plan.goals.filter((goal) => isTodayGoal(goal, now)).map((goal) => goal.id);
    expect(ids).toEqual(['00001', '00002', '00003', '00005', '00006']);
  });

  it('기간 밖이어도 오늘로 고른 목표는 오늘의 목표다', () => {
    expect(isTodayGoal({ ...plan.goals[6], today: true }, now)).toBe(true);
  });

  it('기간이 없으면 today로 판단한다', () => {
    const goal = { id: 'g2', text: '사내 코드 리뷰 리드 참여', done: false };
    expect(isTodayGoal({ ...goal, today: true }, now)).toBe(true);
    expect(isTodayGoal({ ...goal, today: false }, now)).toBe(false);
  });
});

describe('remainingToday · 남은 오늘의 목표를 센다', () => {
  it('완료하지 않은 오늘의 목표 00001, 00002, 00006만 센다', () => {
    expect(remainingToday(plan, now)).toBe(3);
  });

  it('액션 플랜이 없으면 0이다', () => {
    expect(remainingToday(undefined, now)).toBe(0);
  });
});
