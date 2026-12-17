// 예약 요청 저장. 서버가 없으므로 브라우저 localStorage에 둔다. (US 1-3 intent.md "정한 것" · ADR 0001)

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

/** localStorage가 가진 기능 중 저장소가 쓰는 부분. 단위 테스트에서는 메모리 저장소를 넣는다. */
export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>;

const KEY = 'mentoring.bookings';

/** 첫 예약 id. mock-data-dev.md fixture(b-201)에 맞춘다. */
const FIRST_ID = 201;

export function createBookingStore(storage: KeyValueStorage) {
  const readAll = (): Booking[] => {
    try {
      const value = JSON.parse(storage.getItem(KEY) ?? '[]');
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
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
