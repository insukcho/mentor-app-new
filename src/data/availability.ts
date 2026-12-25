// mock-data-dev.md "US 1-3 · 가능한 시간" fixture를 옮긴다. 시각은 서울(+09:00)로 적는다.
// availability.chris와 availabilityNoMatch.chris는 값이 같으므로 하나로 둔다.

/** 멘토별 가능한 시간. 밖에서는 mentorSlotsOf로 읽는다. */
const mentorAvailability: Record<string, string[] | undefined> = {
  Mina: ['2026-12-08T19:00+09:00', '2026-12-09T20:00+09:00', '2026-12-10T18:30+09:00', '2026-12-11T21:00+09:00'],
  Hana: ['2026-12-11T21:00+09:00', '2026-12-12T10:00+09:00'], // 금 · 토 (availabilityNoMatch)
};

/** 멘토의 가능한 시간. 데이터가 없는 멘토는 빈 목록을 준다. (US-1-3/AC-6) */
export function mentorSlotsOf(name: string): string[] {
  return mentorAvailability[name] ?? [];
}

/** 크리스가 가능한 시간. 금요일은 불가하다. */
export const chrisAvailability: string[] = [
  '2026-12-08T19:00+09:00',
  '2026-12-09T20:00+09:00',
  '2026-12-10T18:30+09:00',
];
