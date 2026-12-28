import { test, expect, type Page } from '@playwright/test';

// [US 1-2] 멘토 프로필 확인하기 · intent/[US 1-2] 멘토 프로필 확인하기/spec.md
// 데이터: mock-data-dev.md의 mentors 9명 · 크리스의 시간대 UTC+9

const card = (page: Page, name: string) => page.getByTestId('mentor-card').filter({ hasText: name });
const section = (page: Page, name: '경력' | '전문 분야') => page.getByRole('region', { name });

async function openProfile(page: Page, name: string) {
  await card(page, name).click();
  await expect(page.getByRole('heading', { name: '멘토 프로필' })).toBeVisible();
}

const AC1_FILTERS = { 경력: '10년 이상', 경험: '빅테크 있음', 국가: '대한민국', 시간대: '±3시간' } as const;

async function applyAc1Filters(page: Page) {
  for (const [filter, option] of Object.entries(AC1_FILTERS)) {
    await page.getByLabel(filter).selectOption({ label: option });
  }
  await page.getByRole('button', { name: '필터 적용' }).click();
}

async function expectAc1Result(page: Page) {
  await expect(page.getByRole('heading', { name: '멘토 찾기' })).toBeVisible();
  for (const [filter, option] of Object.entries(AC1_FILTERS)) {
    await expect(page.getByLabel(filter).locator('option:checked')).toHaveText(option);
  }
  await expect(page.getByText('조건에 맞는 멘토 2명')).toBeVisible();
  await expect(page.getByTestId('mentor-card')).toHaveCount(2);
  await expect(card(page, 'Mina')).toBeVisible();
  await expect(card(page, 'Hana')).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await page.goto('mentors');
});

// AC: US-1-2/AC-1
test('AC-1 · 프로필 확인: Mina 카드를 누르면 경력, 전문 분야, [상담 예약하기]가 보인다', async ({ page }) => {
  await openProfile(page, 'Mina');

  await expect(page.getByText('Mina · 시니어 백엔드 엔지니어')).toBeVisible();
  await expect(page.getByText('빅테크 경험 · 대한민국 · 시차 3시간')).toBeVisible();

  await expect(section(page, '경력')).toContainText('총 경력 10년');
  await expect(section(page, '경력').getByRole('listitem')).toHaveText([
    '빅테크 A사 · 시니어 백엔드 엔지니어 (4년)',
    '핀테크 B사 · 백엔드 엔지니어 (6년)',
  ]);

  await expect(section(page, '전문 분야').getByRole('listitem')).toHaveText([
    '백엔드 아키텍처',
    '시스템 설계',
    '주니어 커리어 설계',
  ]);

  // US 1-3에서 누를 수 있는 링크로 바꿨다. 누른 뒤의 화면은 tests/e2e/US-1-3.spec.ts가 확인한다.
  await expect(page.getByRole('link', { name: '상담 예약하기' })).toBeVisible();
});

// AC: US-1-2/AC-2
test('AC-2 · 전문 분야 없음: Jin의 프로필에는 전문 분야 안내가 보이고 경력은 그대로 보인다', async ({ page }) => {
  await openProfile(page, 'Jin');

  await expect(section(page, '전문 분야')).toContainText('등록된 전문 분야 정보가 없습니다.');
  await expect(section(page, '전문 분야').getByRole('listitem')).toHaveCount(0);

  await expect(section(page, '경력')).toContainText('총 경력 12년');
  await expect(section(page, '경력').getByRole('listitem')).toHaveText(['빅테크 C사 · 데이터 엔지니어 (12년)']);
});

// AC: US-1-2/AC-3
test('AC-3 · 경력 이력 없음: Dae의 프로필에는 총 경력과 경력 안내가 보이고 전문 분야는 그대로 보인다', async ({ page }) => {
  await openProfile(page, 'Dae');

  await expect(section(page, '경력')).toContainText('총 경력 6년');
  await expect(section(page, '경력')).toContainText('등록된 경력 정보가 없습니다.');
  await expect(section(page, '경력').getByRole('listitem')).toHaveCount(0);

  await expect(section(page, '전문 분야').getByRole('listitem')).toHaveText(['React', '웹 성능']);
});

// AC: US-1-2/AC-4
test('AC-4 · 목록으로 돌아가기: [← 멘토 목록]과 브라우저 뒤로 가기 모두 적용한 필터와 결과를 그대로 보인다', async ({ page }) => {
  await applyAc1Filters(page);
  await openProfile(page, 'Mina');

  await page.getByRole('link', { name: '멘토 목록' }).click();
  await expectAc1Result(page);

  await openProfile(page, 'Mina');

  await page.goBack();
  await expectAc1Result(page);
});

// GitHub Pages 배포에서 찾은 버그의 회귀 테스트다. spec.md에 없는 조건이라 AC 번호를 붙이지 않는다.
test('새로고침: Mina 카드를 눌러 연 프로필은 새로고침해도 그대로 보인다', async ({ page }) => {
  await openProfile(page, 'Mina');

  await page.reload();

  await expect(page.getByRole('heading', { name: '멘토 프로필' })).toBeVisible();
  await expect(page.getByText('Mina · 시니어 백엔드 엔지니어')).toBeVisible();
});
