import { describe, expect, it } from 'vitest';
import { isReminderDue, nextNotifyWeekday } from '../../../src/reminder/schedule';

// mock-data-dev.md "US 2-3 · 알림" fixture. 2026-12-07은 월요일이다.
const settings = { days: ['월', '수', '금'], time: '08:30' };
const seoul = (dateTime: string) => new Date(`${dateTime}:00+09:00`);
const savedAt = (dateTime: string) => ({ ...settings, savedAt: seoul(dateTime).toISOString() });

describe('isReminderDue · 지금 알릴 차례인지 판단한다', () => {
  it('고른 요일의 알림 시각부터 알린다', () => {
    expect(isReminderDue({ settings, checkedOn: null }, seoul('2026-12-07T08:29'))).toBe(false);
    expect(isReminderDue({ settings, checkedOn: null }, seoul('2026-12-07T08:30'))).toBe(true);
    expect(isReminderDue({ settings, checkedOn: null }, seoul('2026-12-07T09:10'))).toBe(true);
    expect(isReminderDue({ settings, checkedOn: null }, seoul('2026-12-08T08:30'))).toBe(false);
  });

  it('그날 이미 확인했으면 다시 알리지 않고 다음 알림 날에 알린다', () => {
    expect(isReminderDue({ settings, checkedOn: '2026-12-07' }, seoul('2026-12-07T09:10'))).toBe(false);
    expect(isReminderDue({ settings, checkedOn: '2026-12-07' }, seoul('2026-12-09T08:30'))).toBe(true);
  });

  it('오늘 알림 시각이 지난 뒤 설정을 바꿨으면 오늘은 건너뛴다', () => {
    expect(isReminderDue({ settings: savedAt('2026-12-07T09:00'), checkedOn: null }, seoul('2026-12-07T09:01'))).toBe(false);
    expect(isReminderDue({ settings: savedAt('2026-12-07T09:00'), checkedOn: null }, seoul('2026-12-09T08:30'))).toBe(true);
    expect(isReminderDue({ settings: savedAt('2026-12-07T08:00'), checkedOn: null }, seoul('2026-12-07T08:30'))).toBe(true);
  });
});

describe('nextNotifyWeekday · 다음 알림이 갈 요일을 돌려준다', () => {
  it('오늘 알림이 남았으면 오늘, 지났으면 다음에 고른 요일이다', () => {
    expect(nextNotifyWeekday({ settings, checkedOn: null }, seoul('2026-12-07T08:00'))).toBe('월');
    expect(nextNotifyWeekday({ settings, checkedOn: null }, seoul('2026-12-07T08:30'))).toBe('수');
    expect(nextNotifyWeekday({ settings, checkedOn: null }, seoul('2026-12-11T09:00'))).toBe('월');
  });

  it('오늘 이미 알렸으면 시간을 뒤로 바꿔도 다음에 고른 요일이다', () => {
    const later = { ...settings, time: '21:00' };
    expect(nextNotifyWeekday({ settings: later, checkedOn: '2026-12-07' }, seoul('2026-12-07T09:00'))).toBe('수');
  });

  it('고른 요일이 오늘뿐이고 시각이 지났으면 다음 주 같은 요일이다', () => {
    expect(nextNotifyWeekday({ settings: { days: ['월'], time: '08:30' }, checkedOn: null }, seoul('2026-12-07T09:00'))).toBe('월');
  });

  it('고른 요일이 없으면 없다', () => {
    expect(nextNotifyWeekday({ settings: { days: [], time: '08:30' }, checkedOn: null }, seoul('2026-12-07T08:00'))).toBeUndefined();
  });
});
