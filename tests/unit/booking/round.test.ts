import { describe, expect, it } from 'vitest';
import { sessionRound } from '../../../src/booking/round';
import { sessions } from '../../../src/data/sessions';

describe('sessionRound · 회차', () => {
  // AC: US-2-4/AC-7 (단위)
  it('Mina는 끝난 세션이 하나라서 2회차다', () => {
    expect(sessionRound(sessions, 'Mina')).toBe(2);
  });

  it('끝난 세션이 없으면 1회차다', () => {
    expect(sessionRound(sessions, 'Hana')).toBe(1);
  });
});
