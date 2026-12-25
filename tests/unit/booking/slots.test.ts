import { describe, expect, it } from 'vitest';
import { chrisAvailability, mentorSlotsOf } from '../../../src/data/availability';
import { commonSlots, slotDateLabel, slotLabel } from '../../../src/booking/slots';

const NOW = new Date('2026-12-06T10:00:00+09:00');

describe('commonSlots · 서로 가능한 시간', () => {
  it('Mina와 크리스가 모두 가능한 시간만 이른 순서로 남긴다 (금 21:00은 빠진다)', () => {
    expect(commonSlots(mentorSlotsOf('Mina'), chrisAvailability, NOW).map(slotLabel)).toEqual([
      '화 19:00',
      '수 20:00',
      '목 18:30',
    ]);
  });

  it('Hana와는 맞는 시간이 없다', () => {
    expect(mentorSlotsOf('Hana')).not.toEqual([]); // 데이터가 지워져서 통과하는 일을 막는다
    expect(commonSlots(mentorSlotsOf('Hana'), chrisAvailability, NOW)).toEqual([]);
  });

  it('가능한 시간 데이터가 없는 멘토는 맞는 시간이 없다', () => {
    expect(mentorSlotsOf('Alex')).toEqual([]);
    expect(commonSlots(mentorSlotsOf('Alex'), chrisAvailability, NOW)).toEqual([]);
  });

  it('표기가 달라도 같은 시각이면 맞는 시간이다 (UTC로 비교한다)', () => {
    expect(commonSlots(['2026-12-08T10:00Z'], ['2026-12-08T19:00+09:00'], NOW)).toEqual(['2026-12-08T10:00Z']);
  });

  it('지금 시각이 지난 시간은 남기지 않는다', () => {
    const now = new Date('2026-12-08T20:00:00+09:00');
    expect(commonSlots(mentorSlotsOf('Mina'), chrisAvailability, now).map(slotLabel)).toEqual(['수 20:00', '목 18:30']);
  });

  it('지금 시각과 같은 시간은 지난 시간으로 본다', () => {
    const now = new Date('2026-12-08T19:00:00+09:00');
    expect(commonSlots(mentorSlotsOf('Mina'), chrisAvailability, now).map(slotLabel)).toEqual(['수 20:00', '목 18:30']);
  });
});

describe('slotLabel · slotDateLabel · 서울 시간으로 보인다', () => {
  it('"화 19:00"', () => {
    expect(slotLabel('2026-12-08T19:00+09:00')).toBe('화 19:00');
  });

  it('UTC로 적힌 시각도 서울 시간으로 바꾼다', () => {
    expect(slotLabel('2026-12-09T09:30Z')).toBe('수 18:30');
  });

  it('"화 12/8 19:00"', () => {
    expect(slotDateLabel('2026-12-08T19:00+09:00')).toBe('화 12/8 19:00');
  });
});
