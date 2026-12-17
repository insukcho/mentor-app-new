import { describe, expect, it } from 'vitest';
import { isLocked, remainingLabel, savedTimeLabel } from '../../../src/questionnaire/timing';

const AT = '2026-12-08T19:00+09:00';

describe('remainingLabel · 세션까지 남은 시간', () => {
  // AC: US-1-4/AC-1 (단위)
  it('24시간 전은 "세션까지 24시간"이다', () => {
    expect(remainingLabel(AT, new Date('2026-12-07T19:00+09:00'))).toBe('세션까지 24시간');
  });

  // AC: US-1-4/AC-5 (단위)
  it('1시간 30분 전은 "세션까지 1시간 30분"이다', () => {
    expect(remainingLabel(AT, new Date('2026-12-08T17:30+09:00'))).toBe('세션까지 1시간 30분');
  });

  // AC: US-1-4/AC-6 (단위)
  it('정확히 2시간 전은 분을 빼고 "세션까지 2시간"이다', () => {
    expect(remainingLabel(AT, new Date('2026-12-08T17:00+09:00'))).toBe('세션까지 2시간');
  });

  it('1시간보다 적게 남으면 분만 보인다', () => {
    expect(remainingLabel(AT, new Date('2026-12-08T18:15+09:00'))).toBe('세션까지 45분');
  });

  it('남은 시간은 분 단위로 내린다', () => {
    expect(remainingLabel(AT, new Date('2026-12-08T18:59:30+09:00'))).toBe('세션까지 0분');
  });

  it('세션 시각이 지났으면 "세션까지 0분"이다', () => {
    expect(remainingLabel(AT, new Date('2026-12-08T20:00+09:00'))).toBe('세션까지 0분');
  });
});

describe('savedTimeLabel · 저장 시각', () => {
  // AC: US-1-4/AC-3 (단위)
  it('서울 19:00은 "오후 7:00"이다', () => {
    expect(savedTimeLabel('2026-12-07T19:00+09:00')).toBe('오후 7:00');
  });

  it('브라우저 시간대와 상관없이 서울로 보인다', () => {
    expect(savedTimeLabel('2026-12-07T10:00:00Z')).toBe('오후 7:00');
  });
});

describe('isLocked · 세션 2시간 전 잠김', () => {
  // AC: US-1-4/AC-1 (단위)
  it('24시간 전은 잠기지 않는다', () => {
    expect(isLocked(AT, new Date('2026-12-07T19:00+09:00'))).toBe(false);
  });

  it('2시간보다 1분 먼저는 잠기지 않는다', () => {
    expect(isLocked(AT, new Date('2026-12-08T16:59+09:00'))).toBe(false);
  });

  // AC: US-1-4/AC-6 (단위)
  it('정확히 2시간 전은 잠긴다', () => {
    expect(isLocked(AT, new Date('2026-12-08T17:00+09:00'))).toBe(true);
  });

  // AC: US-1-4/AC-5 (단위)
  it('1시간 30분 전은 잠긴다', () => {
    expect(isLocked(AT, new Date('2026-12-08T17:30+09:00'))).toBe(true);
  });

  it('세션 시각이 지나도 잠긴다', () => {
    expect(isLocked(AT, new Date('2026-12-08T20:00+09:00'))).toBe(true);
  });
});
