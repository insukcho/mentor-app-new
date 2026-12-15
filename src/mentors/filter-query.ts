import { ALL_FILTERS, type Filters } from './filter';

// 적용한 필터를 URL 쿼리에 남겨, 프로필에서 돌아오거나 새로 고침해도 되살린다. (US 1-2 plan.md 결정)

/** "전체"(null)가 아닌 필터만 쿼리로 바꾼다. 예: "?years=10&bigTech=true" */
export function filtersToQuery(filters: Filters): string {
  const params = new URLSearchParams();
  for (const key of Object.keys(ALL_FILTERS) as (keyof Filters)[]) {
    if (filters[key] !== null) params.set(key, String(filters[key]));
  }
  const query = params.toString();
  return query ? `?${query}` : '';
}

const toNumber = (value: string | null): number | null => {
  const n = Number(value);
  return value && Number.isFinite(n) ? n : null;
};

const toBoolean = (value: string | null): boolean | null =>
  value === 'true' ? true : value === 'false' ? false : null;

/** 쿼리에서 필터를 되살린다. 읽을 수 없는 값은 "전체"(null)로 본다. */
export function filtersFromQuery(search: string): Filters {
  const params = new URLSearchParams(search);
  return {
    years: toNumber(params.get('years')),
    bigTech: toBoolean(params.get('bigTech')),
    country: params.get('country') || null,
    timezone: toNumber(params.get('timezone')),
  };
}
