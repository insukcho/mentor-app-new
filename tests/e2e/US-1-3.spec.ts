import { test, expect, type Page } from '@playwright/test';

// [US 1-3] 상담 시간 확인과 예약 · intent/[US 1-3] 상담 시간 확인과 예약/spec.md
// 데이터: mock-data-dev.md "US 1-3 · 가능한 시간" fixture · 시계는 fixture의 now로 고정한다

const NOW = '2026-12-06T10:00:00+09:00';

async function openBooking(page: Page, mentor: string, now = NOW) {
  await page.clock.setFixedTime(new Date(now));
  await page.goto(`/mentors/${mentor}`);
  await page.getByRole('link', { name: '상담 예약하기' }).click();
  await expect(page.getByRole('heading', { name: '멘토 선택' })).toBeVisible();
}

const timeGroup = (page: Page) => page.getByRole('group', { name: '가능한 시간' });
const modeGroup = (page: Page) => page.getByRole('group', { name: '진행 방식' });
const requestButton = (page: Page) => page.getByRole('button', { name: '예약 요청' });

async function expectTimes(page: Page, times: string[]) {
  await expect(timeGroup(page).getByRole('radio')).toHaveCount(times.length);
  await expect(timeGroup(page).locator('label')).toHaveText(times);
}

// AC: US-1-3/AC-1
test('AC-1 · 서로 가능한 시간: Mina와 크리스가 모두 가능한 화 · 수 · 목만 보인다', async ({ page }) => {
  await openBooking(page, 'Mina');

  await expect(page.getByText('Mina', { exact: true })).toBeVisible();
  await expect(page.getByText('시니어 백엔드 엔지니어 · 경력 10년')).toBeVisible();
  await expect(page.getByText('빅테크 경험 · 대한민국 · 시차 3시간')).toBeVisible();

  await expectTimes(page, ['화 19:00', '수 20:00', '목 18:30']);
  await expect(page.getByText('금 21:00')).toHaveCount(0);

  await expect(modeGroup(page).getByRole('radio', { name: '온라인' })).toBeVisible();
  await expect(modeGroup(page).getByRole('radio', { name: '대면' })).toBeVisible();
});

// AC: US-1-3/AC-2
test('AC-2 · 시간과 방식을 모두 골라야 요청한다: 처음에는 아무것도 골라져 있지 않다', async ({ page }) => {
  await openBooking(page, 'Mina');

  for (const radio of await page.getByRole('radio').all()) {
    await expect(radio).not.toBeChecked();
  }
  await expect(requestButton(page)).toBeDisabled();

  await page.getByRole('radio', { name: '화 19:00' }).check();
  await expect(requestButton(page)).toBeDisabled();

  await page.getByRole('radio', { name: '온라인' }).check();
  await expect(requestButton(page)).toBeEnabled();
});

// AC: US-1-3/AC-3
test('AC-3 · 예약 요청: 화 19:00 · 온라인으로 요청하면 승인 대기 화면이 보이고 새로 고침해도 남는다', async ({ page }) => {
  await openBooking(page, 'Mina');
  await page.getByRole('radio', { name: '화 19:00' }).check();
  await page.getByRole('radio', { name: '온라인' }).check();
  await requestButton(page).click();

  const expectPending = async () => {
    await expect(page.getByRole('heading', { name: '예약 요청 완료' })).toBeVisible();
    await expect(page.getByRole('status')).toContainText('승인 대기');
    await expect(page.getByRole('status')).toContainText('멘토가 요청을 확인하면 알려 드려요.');
    await expect(page.getByText('Mina', { exact: true })).toBeVisible();
    await expect(page.getByRole('term')).toHaveText(['시간', '진행 방식', '상태']);
    await expect(page.getByRole('definition')).toHaveText(['화 12/8 19:00', '온라인', '승인 대기']);
    await expect(page.getByRole('button', { name: '내 예약 보기' })).toBeDisabled();
  };

  await expectPending();
  await page.reload();
  await expectPending();
});

// AC: US-1-3/AC-4
test('AC-4 · 맞는 시간 없음: Hana와 맞는 시간이 없으면 안내가 보이고 방식과 [예약 요청]을 누를 수 없다', async ({ page }) => {
  await openBooking(page, 'Hana');

  await expect(timeGroup(page)).toContainText('맞는 시간이 없습니다');
  await expect(timeGroup(page).getByRole('radio')).toHaveCount(0);
  await expect(modeGroup(page).getByRole('radio', { name: '온라인' })).toBeDisabled();
  await expect(modeGroup(page).getByRole('radio', { name: '대면' })).toBeDisabled();
  await expect(requestButton(page)).toBeDisabled();
});

// AC: US-1-3/AC-5
test('AC-5 · 지난 시간 숨김: 지금이 화 20:00이면 화 19:00은 보이지 않는다', async ({ page }) => {
  await openBooking(page, 'Mina', '2026-12-08T20:00:00+09:00');

  await expectTimes(page, ['수 20:00', '목 18:30']);
  await expect(page.getByText('화 19:00')).toHaveCount(0);
});

// AC: US-1-3/AC-6
test('AC-6 · 가능한 시간이 없는 멘토: Alex는 가능한 시간 데이터가 없어 안내가 보이고 방식과 [예약 요청]을 누를 수 없다', async ({ page }) => {
  await openBooking(page, 'Alex');

  await expect(timeGroup(page)).toContainText('맞는 시간이 없습니다');
  await expect(timeGroup(page).getByRole('radio')).toHaveCount(0);
  await expect(modeGroup(page).getByRole('radio', { name: '온라인' })).toBeDisabled();
  await expect(modeGroup(page).getByRole('radio', { name: '대면' })).toBeDisabled();
  await expect(requestButton(page)).toBeDisabled();
});
