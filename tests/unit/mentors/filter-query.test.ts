import { describe, expect, it } from 'vitest';
import { ALL_FILTERS } from '../../../src/mentors/filter';
import { filtersFromQuery, filtersToQuery } from '../../../src/mentors/filter-query';

const AC1 = { years: 10, bigTech: true, country: 'KR', timezone: 3 };

describe('filtersToQuery · 적용한 필터를 URL 쿼리로 바꾼다', () => {
  it('"전체"인 필터는 넣지 않는다', () => {
    expect(filtersToQuery(ALL_FILTERS)).toBe('');
    expect(filtersToQuery({ ...ALL_FILTERS, years: 15, bigTech: false })).toBe('?years=15&bigTech=false');
  });

  it('필터 4개를 모두 넣는다', () => {
    expect(filtersToQuery(AC1)).toBe('?years=10&bigTech=true&country=KR&timezone=3');
  });
});

describe('filtersFromQuery · URL 쿼리에서 필터를 되살린다', () => {
  it('filtersToQuery의 결과를 그대로 되돌린다', () => {
    expect(filtersFromQuery(filtersToQuery(AC1))).toEqual(AC1);
  });

  it('쿼리가 없으면 모두 "전체"다', () => {
    expect(filtersFromQuery('')).toEqual(ALL_FILTERS);
  });

  it('읽을 수 없는 값은 "전체"로 본다', () => {
    expect(filtersFromQuery('?years=abc&bigTech=maybe&country=&timezone=')).toEqual(ALL_FILTERS);
  });
});
