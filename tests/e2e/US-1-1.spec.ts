import { test, expect, type Page } from '@playwright/test';

// [US 1-1] 조건으로 멘토 찾기 · intent/[US 1-1] 조건으로 멘토 찾기/spec.md
// 데이터: mock-data-dev.md의 mentors 9명 · 크리스의 시간대 UTC+9

const FILTERS = ['경력', '경험', '국가', '시간대'] as const;
type FilterName = (typeof FILTERS)[number];

const cards = (page: Page) => page.getByTestId('mentor-card');
const card = (page: Page, name: string) => cards(page).filter({ hasText: name });

async function choose(page: Page, choices: Partial<Record<FilterName, string>>) {
  for (const [filter, option] of Object.entries(choices)) {
    await page.getByLabel(filter).selectOption({ label: option });
  }
}

async function apply(page: Page) {
  await page.getByRole('button', { name: '필터 적용' }).click();
}

async function expectAllFiltersAll(page: Page) {
  for (const filter of FILTERS) {
    await expect(page.getByLabel(filter).locator('option:checked')).toHaveText('전체');
  }
}

async function expectAllNineMentors(page: Page) {
  await expect(page.getByText('조건에 맞는 멘토 9명')).toBeVisible();
  await expect(cards(page)).toHaveCount(9);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/mentors');
});

// AC: US-1-1/AC-1
test('AC-1 · 조건으로 찾기: 10년 이상 · 빅테크 있음 · 대한민국 · ±3시간이면 Mina, Hana가 보인다', async ({ page }) => {
  await choose(page, { 경력: '10년 이상', 경험: '빅테크 있음', 국가: '대한민국', 시간대: '±3시간' });
  await apply(page);

  await expect(page.getByText('조건에 맞는 멘토 2명')).toBeVisible();
  await expect(cards(page)).toHaveCount(2);

  const mina = card(page, 'Mina');
  await expect(mina).toContainText('시니어 백엔드 엔지니어');
  await expect(mina).toContainText('경력 10년 · 빅테크 경험 · 대한민국 · 시차 3시간');

  const hana = card(page, 'Hana');
  await expect(hana).toContainText('테크 리드');
  await expect(hana).toContainText('경력 15년 · 빅테크 경험 · 대한민국 · 시차 0시간');
});

// AC: US-1-1/AC-2
test('AC-2 · 시차 경계: 시차 3시간인 Mina는 보이고 시차 4시간인 Jin은 보이지 않는다', async ({ page }) => {
  await choose(page, { 경력: '10년 이상', 경험: '빅테크 있음', 국가: '대한민국', 시간대: '±3시간' });
  await apply(page);

  await expect(card(page, 'Mina')).toBeVisible();
  await expect(card(page, 'Mina')).toContainText('시차 3시간');
  await expect(card(page, 'Jin')).toHaveCount(0);
});

// AC: US-1-1/AC-3
test('AC-3 · 결과 없음: 15년 이상 · 빅테크 없음이면 빈 결과 안내와 필터 요약이 보인다', async ({ page }) => {
  await choose(page, { 경력: '15년 이상', 경험: '빅테크 없음' });
  await apply(page);

  await expect(page.getByText('조건에 맞는 멘토가 없습니다')).toBeVisible();
  await expect(page.getByRole('button', { name: '필터 초기화' })).toBeVisible();
  await expect(page.getByTestId('filter-summary')).toHaveText('필터 · 15년 이상 · 빅테크 없음');
  await expect(cards(page)).toHaveCount(0);
});

// AC: US-1-1/AC-4
test('AC-4 · 필터 선택지: 필터마다 "전체"와 데이터에서 뽑은 선택지가 보인다', async ({ page }) => {
  const options = (filter: FilterName) => page.getByLabel(filter).locator('option');

  await expect(options('경력')).toHaveText(
    ['전체', ...[5, 6, 8, 9, 10, 11, 12, 15].map((y) => `${y}년 이상`)],
  );
  await expect(options('경험')).toHaveText(['전체', '빅테크 있음', '빅테크 없음']);
  await expect(options('국가')).toHaveText(
    ['전체', '일본', '대한민국', '프랑스', '브라질', '인도', '미국', '뉴질랜드'],
  );
  await expect(options('시간대')).toHaveText(
    ['전체', ...Array.from({ length: 12 }, (_, i) => `±${i + 1}시간`)],
  );
});

// AC: US-1-1/AC-5
test('AC-5 · 초기값 "전체": 화면을 열면 필터가 모두 "전체"이고, 그대로 적용하면 9명이 보인다', async ({ page }) => {
  await expectAllFiltersAll(page);

  await apply(page);

  await expectAllNineMentors(page);
});

// AC: US-1-1/AC-6
test('AC-6 · 필터 초기화: [필터 초기화]를 누르면 필터가 모두 "전체"로 돌아간다', async ({ page }) => {
  await choose(page, { 경력: '15년 이상', 경험: '빅테크 없음' });
  await apply(page);
  await expect(page.getByText('조건에 맞는 멘토가 없습니다')).toBeVisible();

  await page.getByRole('button', { name: '필터 초기화' }).click();

  await expectAllFiltersAll(page);

  await apply(page);

  await expectAllNineMentors(page);
});
