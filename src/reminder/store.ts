// 알림 설정 저장. 서버가 없으므로 브라우저 localStorage에 둔다. (US 2-3 intent.md 제약 · ADR 0001)
import { readJson, type KeyValueStorage } from '../storage';
import { WEEKDAYS, type ReminderSettings } from './schedule';

export type SavedReminderSettings = ReminderSettings & {
  /** 설정을 바꾼 시각(UTC ISO). 저장한 적이 없으면 없다. */
  savedAt?: string;
};

const SETTING_KEY = 'mentoring.reminderSetting';
const CHECKED_KEY = 'mentoring.reminderCheckedOn';

/** 설정을 저장한 적이 없으면 평일 08:30에 알린다. (US-2-3/AC-3) */
const defaultSettings = (): SavedReminderSettings => ({ days: ['월', '화', '수', '목', '금'], time: '08:30' });

const isSettings = (value: unknown): value is SavedReminderSettings => {
  const settings = value as Partial<SavedReminderSettings> | null | undefined;
  return (
    Array.isArray(settings?.days) &&
    settings.days.every((day) => WEEKDAYS.includes(day)) &&
    typeof settings.time === 'string' &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(settings.time)
  );
};

export function createReminderStore(storage: KeyValueStorage) {
  return {
    get(): SavedReminderSettings {
      const value = readJson(storage, SETTING_KEY);
      return isSettings(value) ? value : defaultSettings();
    },
    save(settings: ReminderSettings, now: Date): SavedReminderSettings {
      const saved = { days: settings.days, time: settings.time, savedAt: now.toISOString() };
      storage.setItem(SETTING_KEY, JSON.stringify(saved));
      return saved;
    },
    /** 마지막으로 알림을 확인한 서울 날짜. 하루에 한 번만 알리려고 쓴다. (US-2-3/AC-7) */
    checkedOn(): string | null {
      return storage.getItem(CHECKED_KEY);
    },
    markChecked(date: string): void {
      storage.setItem(CHECKED_KEY, date);
    },
  };
}
