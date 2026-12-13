import type { Mentor } from '../data/mentors';

/** 필터 값. null은 "전체"이고, "전체"인 필터는 거르지 않는다. */
export type Filters = {
  /** 경력 N년 이상 */
  years: number | null;
  /** 빅테크 경험 있음(true) · 없음(false) */
  bigTech: boolean | null;
  /** 국가 코드 */
  country: string | null;
  /** 크리스와의 시차 ±N시간 이내(경계 포함) */
  timezone: number | null;
};

export const ALL_FILTERS: Filters = { years: null, bigTech: null, country: null, timezone: null };

/** 시간대 선택지의 최대 시차(±12시간) */
const MAX_TIMEZONE_HOURS = 12;

const COUNTRY_NAMES: Record<string, string> = {
  JP: '일본',
  KR: '대한민국',
  FR: '프랑스',
  BR: '브라질',
  IN: '인도',
  US: '미국',
  NZ: '뉴질랜드',
};

/** 국가 코드를 한글 이름으로 바꾼다. 모르는 코드는 코드 그대로 돌려준다. */
export function countryName(code: string): string {
  return COUNTRY_NAMES[code] ?? code;
}

/** 멘토와 크리스의 시차(시간, 절댓값) */
export function timeDiff(mentor: Mentor, userUtc: number): number {
  return Math.abs(mentor.utc - userUtc);
}

/** 필터마다 "전체"를 뺀 선택지를 데이터에서 뽑는다. */
export function filterOptions(list: Mentor[]) {
  return {
    years: [...new Set(list.map((m) => m.years))].sort((a, b) => a - b),
    bigTech: [true, false],
    country: [...new Set(list.map((m) => m.country))],
    timezone: Array.from({ length: MAX_TIMEZONE_HOURS }, (_, i) => i + 1),
  };
}

/** 필터에 맞는 멘토를 원래 순서대로 돌려준다. */
export function filterMentors(list: Mentor[], filters: Filters, userUtc: number): Mentor[] {
  return list.filter(
    (m) =>
      (filters.years === null || m.years >= filters.years) &&
      (filters.bigTech === null || m.bigTech === filters.bigTech) &&
      (filters.country === null || m.country === filters.country) &&
      (filters.timezone === null || timeDiff(m, userUtc) <= filters.timezone),
  );
}
