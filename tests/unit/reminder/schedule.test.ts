import { describe, expect, it } from 'vitest';
import { isActiveOn, isNotifyDay, isNotifyTime } from '../../../src/reminder/schedule';
import { goals, settings } from '../../fixtures/goals';

// 기대값은 US 2-3 spec.md의 AC-1 경계 조건과 tests/fixtures/goals.ts로만 정한다.
// settings는 월 · 수 · 금 21:30이다. 2026-12-16은 수요일이다.

const seoul = (dateTime: string) => new Date(`${dateTime}:00+09:00`);

const goal = (id: string) => {
  const found = goals.find((g) => g.id === id);
  if (!found) throw new Error(`목 데이터에 목표 ${id}가 없다`);
  return found;
};

describe('isNotifyDay', () => {
  // 경계 조건(알림 요일): 고른 요일에만 알린다. 수요일(2026-12-16)은 알림 요일이다.
  it('고른 요일인 수요일은 참이다', () => {
    expect(isNotifyDay(settings, seoul('2026-12-16T21:30'))).toBe(true);
  });

  // 경계 조건(알림 요일): 목요일(2026-12-17)은 알림 요일이 아니다.
  it('고르지 않은 목요일은 거짓이다', () => {
    expect(isNotifyDay(settings, seoul('2026-12-17T21:30'))).toBe(false);
  });

  // 경계 조건(알림 요일): 요일은 서울 날짜로 정하므로 수요일 00:00(UTC로는 화요일 15:00)도 알림 요일이다.
  it('서울의 수요일 00:00은 UTC로 화요일이어도 참이다', () => {
    expect(isNotifyDay(settings, new Date('2026-12-15T15:00:00Z'))).toBe(true);
  });
});

describe('isNotifyTime', () => {
  // 경계 조건(알림 시각): 21:29는 알림 시각이 아니다.
  it('정한 시각 1분 전인 21:29는 거짓이다', () => {
    expect(isNotifyTime(settings, seoul('2026-12-16T21:29'))).toBe(false);
  });

  // 경계 조건(알림 시각): 정한 시각부터 알림 시각으로 본다. 21:30은 맞다.
  it('정한 시각인 21:30은 참이다', () => {
    expect(isNotifyTime(settings, seoul('2026-12-16T21:30'))).toBe(true);
  });

  // 경계 조건(알림 시각): 정한 시각 뒤인 21:31도 맞다.
  it('정한 시각 1분 뒤인 21:31은 참이다', () => {
    expect(isNotifyTime(settings, seoul('2026-12-16T21:31'))).toBe(true);
  });

  // 경계 조건(알림 시각): 그날이 끝날 때까지 알림 시각으로 본다.
  it('그날의 마지막 분인 23:59는 참이다', () => {
    expect(isNotifyTime(settings, seoul('2026-12-16T23:59'))).toBe(true);
  });

  // 경계 조건(알림 시각): 그날이 끝나면 알림 시각이 아니다.
  it('다음 날 00:00은 거짓이다', () => {
    expect(isNotifyTime(settings, seoul('2026-12-17T00:00'))).toBe(false);
  });
});

describe('isActiveOn', () => {
  const now = seoul('2026-12-16T21:30');

  // 경계 조건(목표 기간): 마감일(due)을 포함한다. 00002는 2026-12-16이 마감 당일이다.
  it('마감 당일인 00002는 참이다', () => {
    expect(isActiveOn(goal('00002'), now)).toBe(true);
  });

  // 경계 조건(목표 기간): 시작일(from)을 포함한다. 00006은 2026-12-16이 시작 당일이다.
  it('시작 당일인 00006은 참이다', () => {
    expect(isActiveOn(goal('00006'), now)).toBe(true);
  });

  // 경계 조건(목표 기간): 00004는 다음 날 시작하므로 기간 밖이다.
  it('다음 날 시작하는 00004는 거짓이다', () => {
    expect(isActiveOn(goal('00004'), now)).toBe(false);
  });

  // 경계 조건(목표 기간): 00007은 전날 마감했으므로 기간 밖이다.
  it('전날 마감한 00007은 거짓이다', () => {
    expect(isActiveOn(goal('00007'), now)).toBe(false);
  });

  // 경계 조건(목표 기간): 완료 여부는 기간 판단에 쓰지 않는다. 00005는 완료했고 2026-12-16이 마감 당일이다.
  it('완료한 목표 00005도 기간 안이면 참이다', () => {
    expect(isActiveOn(goal('00005'), now)).toBe(true);
  });

  // 경계 조건(서울 시간 · 목표 기간): 마감일은 서울 날짜로 끝난다. 2026-12-17 00:00은 UTC로 12-16이지만 00002의 기간 밖이다.
  it('서울 날짜로 마감 다음 날 00:00이면 00002는 거짓이다', () => {
    expect(isActiveOn(goal('00002'), seoul('2026-12-17T00:00'))).toBe(false);
  });

  // 경계 조건(서울 시간 · 목표 기간): 시작일은 서울 날짜로 시작한다. 2026-12-16 00:00은 UTC로 12-15이지만 00006의 기간 안이다.
  it('서울 날짜로 시작 당일 00:00이면 00006은 참이다', () => {
    expect(isActiveOn(goal('00006'), seoul('2026-12-16T00:00'))).toBe(true);
  });
});
