import { test, expect, type Page } from '@playwright/test';

// [US 2-1] 실행 목표 기록하기 · intent/[US 2-1] 실행 목표 기록하기/spec.md
// 데이터: mock-data-dev.md "US 2-1 · 실행 목표 기록" fixture · 시계는 상담이 끝난 뒤로 고정한다

const NOW = '2026-11-03T20:00:00+09:00';
const NEXT_DAY = '2026-11-04T09:00:00+09:00';

const sessionGoalsFull = ['이력서 프로젝트 3개 정리', '시스템 설계 책 1장씩 읽기', '사내 코드 리뷰 리드 참여'];
const [GOAL] = sessionGoalsFull;
const EDITED = '이력서 프로젝트 2개 정리';
const EMPTY_ERROR = '목표를 입력해 주세요';
const FULL_NOTICE = '목표는 3개까지 기록할 수 있어요';

/** 저장된 목표를 넣고 세션 내역 화면을 연다. 키가 없을 때만 넣어 새로 고침에도 지워지지 않게 한다. */
async function openSession(page: Page, saved: string[] = []) {
  await page.addInitScript((saved) => {
    if (saved.length && !localStorage.getItem('mentoring.sessionGoals')) {
      localStorage.setItem('mentoring.sessionGoals', JSON.stringify({ 's-101': saved }));
    }
  }, saved);
  await page.clock.setFixedTime(new Date(NOW));
  await page.goto('/sessions/s-101');
  await expect(page.getByRole('heading', { name: '세션 내역' })).toBeVisible();
}

const goalList = (page: Page) => page.getByRole('list', { name: '실행 목표' });
const goalItems = (page: Page) => goalList(page).getByRole('listitem');
const newGoal = (page: Page) => page.getByPlaceholder('목표를 입력하세요');
const saveButton = (page: Page) => page.getByRole('button', { name: '저장', exact: true });
const editButton = (page: Page) => goalList(page).getByRole('button', { name: '편집' });
const editInput = (page: Page) => page.getByLabel('목표 수정');
/** 편집 중인 목표 줄의 [저장] */
const editSaveButton = (page: Page) => goalList(page).getByRole('button', { name: '저장', exact: true });

async function saveGoal(page: Page, text: string) {
  await newGoal(page).fill(text);
  await saveButton(page).click();
}

// AC: US-2-1/AC-1
test('AC-1 · 목표 저장: 저장한 목표와 [편집]이 보이고 입력칸이 비워진다', async ({ page }) => {
  await openSession(page);
  await expect(page.getByText('Mina · 화 19:00 · 온라인 · 종료')).toBeVisible();

  await saveGoal(page, GOAL);
  await expect(goalItems(page)).toHaveCount(1);
  await expect(goalItems(page).getByText(GOAL, { exact: true })).toBeVisible();
  await expect(editButton(page)).toBeVisible();
  await expect(newGoal(page)).toHaveValue('');
});

// AC: US-2-1/AC-2
test('AC-2 · 다음 날에도 목표가 남는다', async ({ page }) => {
  await openSession(page);
  await saveGoal(page, GOAL);
  await expect(goalItems(page)).toHaveCount(1);

  await page.clock.setFixedTime(new Date(NEXT_DAY));
  await page.goto('/sessions/s-101');
  await expect(goalItems(page).getByText(GOAL, { exact: true })).toBeVisible();
});

// AC: US-2-1/AC-3
test('AC-3 · 빈 목표는 저장하지 않는다', async ({ page }) => {
  await openSession(page, [GOAL]);
  await saveGoal(page, '');
  await expect(page.getByText(EMPTY_ERROR)).toBeVisible();
  await expect(goalItems(page)).toHaveCount(1);
  await expect(goalItems(page).getByText(GOAL, { exact: true })).toBeVisible();
});

// AC: US-2-1/AC-4
test('AC-4 · 목표 편집: 고친 목표가 보이고 새로 고침해도 남는다', async ({ page }) => {
  await openSession(page, [GOAL]);
  await editButton(page).click();
  await expect(editInput(page)).toHaveValue(GOAL);
  await expect(editSaveButton(page)).toBeVisible();

  await editInput(page).fill(EDITED);
  await editSaveButton(page).click();
  await expect(page.getByText(EDITED, { exact: true })).toBeVisible();
  await expect(page.getByText(GOAL, { exact: true })).toHaveCount(0);

  await page.reload();
  await expect(page.getByText(EDITED, { exact: true })).toBeVisible();
});

// AC: US-2-1/AC-5
test('AC-5 · 편집에서 목표를 비우면 저장하지 않는다', async ({ page }) => {
  await openSession(page, [GOAL]);
  await editButton(page).click();
  await editInput(page).fill('');
  await editSaveButton(page).click();
  await expect(page.getByText(EMPTY_ERROR)).toBeVisible();

  await page.reload();
  await expect(goalItems(page).getByText(GOAL, { exact: true })).toBeVisible();
});

// AC: US-2-1/AC-6
test('AC-6 · 목표는 3개까지 저장한다', async ({ page }) => {
  const expectFull = async () => {
    await expect(goalItems(page)).toHaveCount(3);
    for (const goal of sessionGoalsFull) await expect(goalItems(page).getByText(goal, { exact: true })).toBeVisible();
    await expect(newGoal(page)).toBeHidden();
    await expect(saveButton(page)).toBeHidden();
    await expect(page.getByText(FULL_NOTICE)).toBeVisible();
  };
  await openSession(page, sessionGoalsFull.slice(0, 2));
  await expect(page.getByText(FULL_NOTICE)).toBeHidden();
  await saveGoal(page, sessionGoalsFull[2]);
  await expectFull();

  await page.reload();
  await expectFull();
});
