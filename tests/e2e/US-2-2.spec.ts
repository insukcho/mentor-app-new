import { test, expect, type Locator, type Page } from '@playwright/test';

// [US 2-2] 오늘의 목표 확인·완료하기 · intent/[US 2-2] 오늘의 목표 확인·완료하기/spec.md
// 데이터: mock-data-dev.md "US 2-2 · 오늘의 목표" fixture · 시계는 fixture의 now로 고정한다

const NOW = '2026-12-07T08:00:00+09:00';

const DOC = '주 1회 아키텍처 문서 작성';
const REVIEW = '사내 코드 리뷰 리드 참여';
const BOOK = '시스템 설계 책 1장씩 읽기';
const RESUME = '이력서 프로젝트 3개 정리';

const actionPlan = {
  mentor: 'Mina',
  goals: [
    { id: 'g1', text: DOC, done: true, today: false },
    { id: 'g2', text: REVIEW, done: false, today: true },
    { id: 'g3', text: BOOK, done: false, today: false },
    { id: 'g4', text: RESUME, done: false, today: false },
  ],
};

test.use({ viewport: { width: 390, height: 844 } });

/** 액션 플랜을 넣고 홈 화면을 연다. 키가 없을 때만 넣어 새로 고침에도 지워지지 않게 한다. */
async function openHome(page: Page) {
  await page.addInitScript((plan) => {
    if (!localStorage.getItem('mentoring.actionPlan')) {
      localStorage.setItem('mentoring.actionPlan', JSON.stringify(plan));
    }
  }, actionPlan);
  await page.clock.setFixedTime(new Date(NOW));
  await page.goto('/home');
  await expect(page.getByRole('heading', { name: '홈', exact: true })).toBeVisible();
}

const todayGoals = (page: Page) => page.getByRole('region', { name: '오늘의 목표' });
const otherGoals = (page: Page) => page.getByRole('region', { name: '다른 목표' });
const goalRow = (area: Locator, text: string) => area.getByRole('listitem').filter({ hasText: text });
const checkbox = (page: Page, text: string) => page.getByRole('checkbox', { name: text });
const moveButton = (row: Locator) => row.getByRole('button', { name: '오늘로' });
const todayMark = (row: Locator) => row.getByText('오늘', { exact: true });

async function expectProgress(page: Page, percent: string, count: string) {
  await expect(page.getByText(percent, { exact: true })).toBeVisible();
  await expect(page.getByText(count)).toBeVisible();
  await expect(page.getByRole('progressbar')).toHaveAttribute('value', percent.replace('%', ''));
}

async function expectStruck(page: Page, text: string, struck: boolean) {
  const label = expect(page.getByText(text, { exact: true }));
  await (struck ? label : label.not).toHaveCSS('text-decoration-line', 'line-through');
}

// AC: US-2-2/AC-1
test('AC-1 · 오늘의 목표 확인: 달성률과 오늘의 목표, 다른 목표가 보인다', async ({ page }) => {
  await openHome(page);
  await expect(page.getByText('멘토링 액션 플랜 · Mina')).toBeVisible();
  await expectProgress(page, '25%', '4개 중 1개 완료');

  await expect(todayGoals(page).getByRole('listitem')).toHaveCount(1);
  await expect(todayMark(goalRow(todayGoals(page), REVIEW))).toBeVisible();

  await expect(otherGoals(page).getByRole('listitem')).toHaveCount(3);
  await expect(goalRow(otherGoals(page), DOC)).toBeVisible();
  await expectStruck(page, DOC, true);
  await expectStruck(page, BOOK, false);
  await expectStruck(page, RESUME, false);
  await expect(moveButton(goalRow(otherGoals(page), DOC))).toHaveCount(0);
  await expect(moveButton(goalRow(otherGoals(page), BOOK))).toBeVisible();
  await expect(moveButton(goalRow(otherGoals(page), RESUME))).toBeVisible();

  // 스마트폰 폭에서 화면이 옆으로 넘치지 않는다.
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

// AC: US-2-2/AC-2
test('AC-2 · 완료 표시: 체크하면 50%가 되고 새로 고침해도 남는다', async ({ page }) => {
  await openHome(page);
  await expectStruck(page, REVIEW, false);
  await checkbox(page, REVIEW).click();

  await expect(checkbox(page, REVIEW)).toBeChecked();
  await expectStruck(page, REVIEW, true);
  await expectProgress(page, '50%', '4개 중 2개 완료');

  await page.reload();
  await expect(checkbox(page, REVIEW)).toBeChecked();
  await expectProgress(page, '50%', '4개 중 2개 완료');
});

// AC: US-2-2/AC-3
test('AC-3 · 완료 취소: 다시 탭하면 체크와 취소선이 사라지고 25%로 돌아간다', async ({ page }) => {
  await openHome(page);
  await checkbox(page, REVIEW).click();
  await expectProgress(page, '50%', '4개 중 2개 완료');

  await checkbox(page, REVIEW).click();
  await expect(checkbox(page, REVIEW)).not.toBeChecked();
  await expectStruck(page, REVIEW, false);
  await expectProgress(page, '25%', '4개 중 1개 완료');
});

// AC: US-2-2/AC-4
test('AC-4 · 오늘로 옮기기: 이미 있던 오늘의 목표와 함께 보이고 새로 고침해도 남는다', async ({ page }) => {
  await openHome(page);
  await moveButton(goalRow(otherGoals(page), BOOK)).click();

  await expect(todayMark(goalRow(todayGoals(page), REVIEW))).toBeVisible();
  await expect(todayMark(goalRow(todayGoals(page), BOOK))).toBeVisible();
  await expect(goalRow(otherGoals(page), BOOK)).toHaveCount(0);

  await page.reload();
  await expect(goalRow(todayGoals(page), BOOK)).toBeVisible();
  await expect(goalRow(otherGoals(page), BOOK)).toHaveCount(0);
});
