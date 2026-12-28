import { CHRIS_UTC, type Mentor } from '../data/mentors';
import { profilePath, toUrl } from '../router';
import { el } from '../dom';
import { ALL_FILTERS, countryName, filterMentors, filterOptions, type Filters } from '../mentors/filter';
import { filtersFromQuery, filtersToQuery } from '../mentors/filter-query';
import { cardMeta } from '../mentors/format';

type FilterKey = keyof Filters;

type Option = { value: string; label: string };

/** 화면 상태. applied가 바뀌면 render가 결과 영역을 다시 그린다. */
type State = { applied: Filters };

const ALL = '';

/** 카드 전체가 프로필 링크다. (US 1-2 intent.md "정한 것") */
function mentorCard(mentor: Mentor): HTMLElement {
  const link = el(
    'a',
    { className: 'mentor-card', href: toUrl(profilePath(mentor.name)) },
    el('p', { className: 'mentor-card__head' }, el('strong', {}, mentor.name), ` · ${mentor.title}`),
    el('p', { className: 'mentor-card__meta' }, cardMeta(mentor, CHRIS_UTC)),
  );
  link.dataset.testid = 'mentor-card';
  link.dataset.fromSearch = 'true';
  return el('li', {}, link);
}

export function mountMentorSearch(root: HTMLElement, list: Mentor[]): void {
  const options = filterOptions(list);
  const fields: { key: FilterKey; label: string; options: Option[]; parse: (v: string) => Filters[FilterKey] }[] = [
    { key: 'years', label: '경력', options: options.years.map((y) => ({ value: String(y), label: `${y}년 이상` })), parse: Number },
    { key: 'bigTech', label: '경험', options: options.bigTech.map((b) => ({ value: String(b), label: b ? '빅테크 있음' : '빅테크 없음' })), parse: (v) => v === 'true' },
    { key: 'country', label: '국가', options: options.country.map((c) => ({ value: c, label: countryName(c) })), parse: (v) => v },
    { key: 'timezone', label: '시간대', options: options.timezone.map((h) => ({ value: String(h), label: `±${h}시간` })), parse: Number },
  ];

  /** 선택지에 없는 값은 "전체"로 본다. 쿼리를 손으로 고친 경우에 대비한다. */
  const knownFilters = (filters: Filters): Filters => {
    const known: Filters = { ...ALL_FILTERS };
    for (const field of fields) {
      const value = filters[field.key];
      if (value !== null && field.options.some((o) => o.value === String(value))) Object.assign(known, { [field.key]: value });
    }
    return known;
  };

  // 적용한 필터는 URL 쿼리에서 되살린다. 프로필에서 돌아와도 필터와 결과가 그대로다. (US-1-2/AC-4)
  const state: State = { applied: knownFilters(filtersFromQuery(location.search)) };

  /** 적용한 필터를 history에 새 항목을 만들지 않고 URL 쿼리에 남긴다. */
  const saveToUrl = (): void => {
    history.replaceState(history.state, '', toUrl(`/mentors${filtersToQuery(state.applied)}`));
  };

  const selects = fields.map((field) => {
    const id = `filter-${field.key}`;
    const select = el(
      'select',
      { id, name: field.key },
      el('option', { value: ALL }, '전체'),
      ...field.options.map((o) => el('option', { value: o.value }, o.label)),
    );
    const applied = state.applied[field.key];
    select.value = applied === null ? ALL : String(applied);
    return { field, select, wrapper: el('div', { className: 'filter' }, el('label', { htmlFor: id }, field.label), select) };
  });

  const readFilters = (): Filters => {
    const filters: Filters = { ...ALL_FILTERS };
    for (const { field, select } of selects) {
      if (select.value !== ALL) Object.assign(filters, { [field.key]: field.parse(select.value) });
    }
    return filters;
  };

  const form = el(
    'form',
    { className: 'filters' },
    el('div', { className: 'filters__grid' }, ...selects.map((s) => s.wrapper)),
    el('button', { type: 'submit' }, '필터 적용'),
  );
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    state.applied = readFilters();
    saveToUrl();
    render();
  });

  const results = el('section', { className: 'results' });

  /** "전체"가 아닌 필터만 선택지 이름으로 모은다. 예: "필터 · 15년 이상 · 빅테크 없음" */
  const summaryText = (filters: Filters): string => {
    const labels = fields
      .filter((field) => filters[field.key] !== null)
      .map((field) => field.options.find((o) => o.value === String(filters[field.key]))!.label);
    return ['필터', ...labels].join(' · ');
  };

  const reset = (): void => {
    for (const { select } of selects) select.value = ALL;
    state.applied = { ...ALL_FILTERS };
    saveToUrl();
    render();
  };

  function emptyResult(): HTMLElement[] {
    const summary = el('p', { className: 'filter-summary' }, summaryText(state.applied));
    summary.dataset.testid = 'filter-summary';
    const resetButton = el('button', { type: 'button', className: 'reset' }, '필터 초기화');
    resetButton.addEventListener('click', reset);
    return [
      summary,
      el('div', { className: 'empty' }, el('p', { className: 'empty__icon', ariaHidden: 'true' }, '🔍'), el('p', { className: 'empty__text' }, '조건에 맞는 멘토가 없습니다'), resetButton),
    ];
  }

  function render(): void {
    const found = filterMentors(list, state.applied, CHRIS_UTC);
    // 결과가 없으면 와이어프레임(mentor-search-empty)처럼 필터 대신 적용한 필터 요약을 보인다.
    form.hidden = found.length === 0;
    if (found.length === 0) {
      results.replaceChildren(...emptyResult());
      return;
    }
    results.replaceChildren(
      el('h2', {}, '조건에 맞는 멘토 ', el('span', { className: 'count' }, `${found.length}명`)),
      el('ul', { className: 'mentor-list' }, ...found.map(mentorCard)),
    );
  }

  root.replaceChildren(el('h1', {}, '멘토 찾기'), form, results);
  render();
}
