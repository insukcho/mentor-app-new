import { beforeEach, describe, expect, it } from 'vitest';
import { createBookingStore } from '../../../src/booking/store';
import type { KeyValueStorage } from '../../../src/storage';

/** localStorage 대신 쓰는 메모리 저장소 */
function memoryStorage(): KeyValueStorage {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
  };
}

describe('createBookingStore · 예약 요청 저장', () => {
  let storage: KeyValueStorage;
  beforeEach(() => {
    storage = memoryStorage();
  });

  // AC: US-1-3/AC-3 (단위)
  it('첫 요청은 fixture대로 b-201 · 승인 대기(PENDING)로 저장한다', () => {
    const booking = createBookingStore(storage).request({ mentor: 'Mina', at: '2026-12-08T19:00+09:00', mode: 'online' });
    expect(booking).toEqual({ id: 'b-201', mentor: 'Mina', at: '2026-12-08T19:00+09:00', mode: 'online', status: 'PENDING' });
  });

  it('id는 b-201부터 차례로 붙는다', () => {
    const store = createBookingStore(storage);
    store.request({ mentor: 'Mina', at: '2026-12-08T19:00+09:00', mode: 'online' });
    expect(store.request({ mentor: 'Mina', at: '2026-12-09T20:00+09:00', mode: 'offline' }).id).toBe('b-202');
  });

  it('새로 만든 저장소에서도 id로 다시 읽는다 (새로 고침)', () => {
    const { id } = createBookingStore(storage).request({ mentor: 'Mina', at: '2026-12-08T19:00+09:00', mode: 'online' });
    expect(createBookingStore(storage).get(id)?.mentor).toBe('Mina');
  });

  it('없는 id는 undefined다', () => {
    expect(createBookingStore(storage).get('b-999')).toBeUndefined();
  });

  it('저장된 값을 읽을 수 없으면 빈 목록으로 본다', () => {
    storage.setItem('mentoring.bookings', '{broken');
    const store = createBookingStore(storage);
    expect(store.get('b-201')).toBeUndefined();
    expect(store.request({ mentor: 'Mina', at: '2026-12-08T19:00+09:00', mode: 'online' }).id).toBe('b-201');
  });

  it.each(['{}', 'null'])('저장된 값의 형태가 다르면(%s) 빈 목록으로 본다', (value) => {
    storage.setItem('mentoring.bookings', value);
    const store = createBookingStore(storage);
    expect(store.get('b-201')).toBeUndefined();
    expect(store.request({ mentor: 'Mina', at: '2026-12-08T19:00+09:00', mode: 'online' }).id).toBe('b-201');
  });
});
