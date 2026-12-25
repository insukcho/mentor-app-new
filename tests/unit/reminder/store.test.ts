import { beforeEach, describe, expect, it } from 'vitest';
import type { KeyValueStorage } from '../../../src/booking/store';
import { createReminderStore } from '../../../src/reminder/store';

const KEY = 'mentoring.reminderSetting';
const DEFAULT = { days: ['월', '화', '수', '목', '금'], time: '08:30' };

function memoryStorage(): KeyValueStorage {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  };
}

describe('createReminderStore · 알림 설정 저장', () => {
  let storage: KeyValueStorage;
  beforeEach(() => {
    storage = memoryStorage();
  });

  it('저장한 적이 없으면 평일 08:30이다', () => {
    expect(createReminderStore(storage).get()).toEqual(DEFAULT);
  });

  it('저장한 요일과 시간을 바꾼 시각(UTC)과 함께 돌려준다', () => {
    createReminderStore(storage).save({ days: ['월', '수'], time: '09:00' }, new Date('2026-12-07T08:00:00+09:00'));
    expect(createReminderStore(storage).get()).toEqual({ days: ['월', '수'], time: '09:00', savedAt: '2026-12-06T23:00:00.000Z' });
  });

  it('요일을 하나도 고르지 않은 설정도 그대로 저장한다', () => {
    createReminderStore(storage).save({ days: [], time: '09:00' }, new Date());
    expect(createReminderStore(storage).get().days).toEqual([]);
  });

  it.each(['{', '[]', '{"days":["MON"],"time":"08:30"}', '{"days":["월"],"time":"25:00"}'])(
    '읽을 수 없는 값 %s이면 기본값이다',
    (value) => {
      storage.setItem(KEY, value);
      expect(createReminderStore(storage).get()).toEqual(DEFAULT);
    },
  );

  it('마지막으로 확인한 날짜를 저장한다', () => {
    const store = createReminderStore(storage);
    expect(store.checkedOn()).toBeNull();
    store.markChecked('2026-12-07');
    expect(createReminderStore(storage).checkedOn()).toBe('2026-12-07');
  });
});
