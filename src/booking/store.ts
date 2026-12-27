// 예약 요청 저장. 서버가 없으므로 브라우저 localStorage에 둔다. (US 1-3 intent.md "정한 것" · ADR 0001)
import { readJson, type KeyValueStorage } from '../storage';

export type Mode = 'online' | 'offline';
export type BookingStatus = 'PENDING' | 'CONFIRMED';

export type Booking = {
  id: string;
  mentor: string;
  /** 시각(서울 +09:00로 적는다) */
  at: string;
  mode: Mode;
  status: BookingStatus;
};

export type BookingRequest = Pick<Booking, 'mentor' | 'at' | 'mode'>;

const KEY = 'mentoring.bookings';

/** 첫 예약 id. mock-data-dev.md fixture(b-201)에 맞춘다. */
const FIRST_ID = 201;

export function createBookingStore(storage: KeyValueStorage) {
  const readAll = (): Booking[] => {
    const value = readJson(storage, KEY);
    return Array.isArray(value) ? (value as Booking[]) : [];
  };

  return {
    /** 예약을 승인 대기로 저장하고 돌려준다. */
    request(request: BookingRequest): Booking {
      const all = readAll();
      const booking: Booking = { id: `b-${FIRST_ID + all.length}`, ...request, status: 'PENDING' };
      storage.setItem(KEY, JSON.stringify([...all, booking]));
      return booking;
    },
    get(id: string): Booking | undefined {
      return readAll().find((b) => b.id === id);
    },
  };
}
