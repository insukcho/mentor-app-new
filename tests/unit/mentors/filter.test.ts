import { describe, expect, it } from 'vitest';
import { mentors, CHRIS_UTC, type Mentor } from '../../../src/data/mentors';
import {
  ALL_FILTERS,
  countryName,
  filterMentors,
  filterOptions,
  timeDiff,
  type Filters,
} from '../../../src/mentors/filter';

const names = (list: Mentor[]) => list.map((m) => m.name);
const find = (name: string) => mentors.find((m) => m.name === name)!;

describe('filterOptions · 선택지를 데이터에서 뽑는다', () => {
  const options = filterOptions(mentors);

  it('경력은 years 값을 중복 없이 오름차순으로 뽑는다', () => {
    expect(options.years).toEqual([5, 6, 8, 9, 10, 11, 12, 15]);
  });

  it('경험은 있음 · 없음 순서다', () => {
    expect(options.bigTech).toEqual([true, false]);
  });

  it('국가는 데이터에 처음 나온 순서대로 중복 없이 뽑는다', () => {
    expect(options.country).toEqual(['JP', 'KR', 'FR', 'BR', 'IN', 'US', 'NZ']);
  });

  it('시간대는 1부터 12까지 1시간 단위다', () => {
    expect(options.timezone).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });
});

describe('countryName · 국가 코드를 한글 이름으로 바꾼다', () => {
  it.each([
    ['JP', '일본'], ['KR', '대한민국'], ['FR', '프랑스'], ['BR', '브라질'],
    ['IN', '인도'], ['US', '미국'], ['NZ', '뉴질랜드'],
  ])('%s → %s', (code, name) => {
    expect(countryName(code)).toBe(name);
  });
});

describe('timeDiff · 크리스(UTC+9)와의 시차는 절댓값이다', () => {
  it.each([
    ['Hana', 0], ['Mina', 3], ['Jin', 4], ['Leo', 3], ['Dae', 12],
  ])('%s는 %i시간이다', (name, hours) => {
    expect(timeDiff(find(name), CHRIS_UTC)).toBe(hours);
  });
});

describe('filterMentors', () => {
  const apply = (filters: Partial<Filters>) =>
    names(filterMentors(mentors, { ...ALL_FILTERS, ...filters }, CHRIS_UTC));

  it('"전체"는 거르지 않는다: 모두 "전체"면 9명이 순서대로 나온다', () => {
    expect(apply({})).toEqual(['Alex', 'Mina', 'Jin', 'Sora', 'Hana', 'Dae', 'Yuna', 'Sam', 'Leo']);
  });

  // AC: US-1-1/AC-1 (단위)
  it('10년 이상 · 빅테크 있음 · 대한민국 · ±3시간이면 Mina, Hana다', () => {
    expect(apply({ years: 10, bigTech: true, country: 'KR', timezone: 3 })).toEqual(['Mina', 'Hana']);
  });

  // AC: US-1-1/AC-2 (단위)
  it('시차 경계를 포함한다: ±3시간에 시차 3시간 Mina는 들고, 시차 4시간 Jin은 빠진다', () => {
    const result = apply({ years: 10, bigTech: true, country: 'KR', timezone: 3 });
    expect(result).toContain('Mina');
    expect(result).not.toContain('Jin');
  });

  // 이슈 #18
  it('크리스보다 시간대가 빠른 멘토도 시차로 거른다: ±3시간에 시차 3시간 Leo(UTC+12)가 든다', () => {
    expect(apply({ timezone: 3 })).toEqual(['Alex', 'Mina', 'Hana', 'Leo']);
  });

  // AC: US-1-1/AC-3 (단위)
  it('15년 이상 · 빅테크 없음이면 아무도 없다', () => {
    expect(apply({ years: 15, bigTech: false })).toEqual([]);
  });

  it('경력은 이상(>=)으로 거른다', () => {
    expect(apply({ years: 12 })).toEqual(['Alex', 'Jin', 'Hana']);
  });

  it('빅테크 없음만 고르면 빅테크 경험이 없는 멘토만 나온다', () => {
    expect(apply({ bigTech: false })).toEqual(['Sora', 'Dae', 'Yuna', 'Sam', 'Leo']);
  });
});
