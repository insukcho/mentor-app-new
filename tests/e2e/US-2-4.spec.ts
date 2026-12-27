import { test, expect, type Page } from '@playwright/test';

// [US 2-4] 성장 회고 기록·공유하기 · intent/[US 2-4] 성장 회고 기록·공유하기/spec.md
// 데이터: mock-data-dev.md "US 2-4 · 성장 회고" · "US 2-2 · 오늘의 목표" · "US 1-4 · 사전 질문지" fixture · 시계는 고정한다

const NOW = '2026-12-07T19:00:00+09:00';
const NOW_LOCKED = '2026-12-08T17:30:00+09:00';
const BEFORE_END = '2026-11-30T23:58:00+09:00';
const AT_END = '2026-11-30T23:59:00+09:00';

const endedPlan = { mentor: 'Mina', endedAt: '2026-11-30T23:59+09:00', goals: 5, done: 4 };
const retro = {
  beforeAfter: '설계 문서를 먼저 쓰고 리뷰를 받으니, 코드 리뷰에서 되돌아오는 일이 줄었어요.',
  message: '덕분에 방향이 잡혔어요. 다음엔 시스템 설계 면접을 여쭤보고 싶어요.',
};
const actionPlan = {
  mentor: 'Mina',
  goals: [
    { id: 'g1', text: '주 1회 아키텍처 문서 작성', done: true, today: false },
    { id: 'g2', text: '사내 코드 리뷰 리드 참여', done: false, today: true },
    { id: 'g3', text: '시스템 설계 책 1장씩 읽기', done: false, today: false },
    { id: 'g4', text: '이력서 프로젝트 3개 정리', done: false, today: false },
  ],
};
const booking = { id: 'b-201', mentor: 'Mina', at: '2026-12-08T19:00+09:00', mode: 'online', status: 'CONFIRMED' };
const hanaBooking = { id: 'b-202', mentor: 'Hana', at: '2026-12-11T21:00+09:00', mode: 'online', status: 'CONFIRMED' };
const questionnaire = {
  role: '빅테크 2년차 백엔드 · Java, Spring, AWS',
  concern: '시니어 백엔드로 가려면 지금 무엇에 집중해야 할지 모르겠어요.',
  questions: ['시스템 설계는 어떻게 공부하셨나요?', '2년차에 꼭 해 봐야 할 경험은 무엇인가요?'],
};

test.use({ viewport: { width: 390, height: 844 } });

/** fixture를 localStorage에 한 번만 넣고 시계를 고정한다. 새로 고침하거나 화면을 옮겨도 다시 넣지 않는다. */
async function seed(page: Page, data: Record<string, unknown>, now = NOW) {
  await page.addInitScript((data) => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    for (const [key, value] of Object.entries(data)) localStorage.setItem(key, JSON.stringify(value));
  }, data);
  await page.clock.setFixedTime(new Date(now));
}

const PLAN = { 'mentoring.endedPlan': endedPlan };
const PLAN_AND_BOOKING = { ...PLAN, 'mentoring.bookings': [booking] };

const heading = (page: Page, name: string) => page.getByRole('heading', { name, exact: true });
const retroLink = (page: Page) => page.getByRole('link', { name: '성장 회고' });
const beforeAfter = (page: Page) => page.getByLabel('업무 적용 회고 (Before & After)');
const message = (page: Page) => page.getByLabel('멘토에게 전하는 말');
const rating = (page: Page) => page.getByRole('group', { name: '만족도' });
const star = (page: Page, n: number) => rating(page).getByRole('radio', { name: `${n}점`, exact: true });
const score = (page: Page, n: number) => rating(page).getByText(`${n}점`, { exact: true });
const retroShare = (page: Page) => page.getByRole('button', { name: '멘토에게 회고 공유하기' });
const sharedNote = (page: Page) => page.getByText('멘토에게 공유했어요.');

const attach = (page: Page) =>
  page.getByRole('checkbox', { name: '이전 멘토링 액션 플랜 달성률(80%) 및 회고 요약 불러오기' });
const summaryLine = (page: Page, points: number) =>
  page.getByText(`“설계 문서를 먼저 쓰고 리뷰를 받으니…” · 만족도 ${points}점`);
const role = (page: Page) => page.getByLabel('현재 직무 · 기술 스택');
const concern = (page: Page) => page.getByLabel('가장 해결하고 싶은 커리어 고민');
const questionnaireShare = (page: Page) => page.getByRole('button', { name: '멘토에게 공유하기' });

async function openRetro(page: Page) {
  await page.goto('/retro');
  await expect(heading(page, '성장 회고')).toBeVisible();
}

async function openQuestionnaire(page: Page, bookingId = 'b-201') {
  await page.goto(`/bookings/${bookingId}/questionnaire`);
  await expect(heading(page, '사전 질문지')).toBeVisible();
}

/** fixture의 회고를 적고 5점을 골라 Mina에게 공유한다. */
async function shareRetro(page: Page) {
  await openRetro(page);
  await beforeAfter(page).fill(retro.beforeAfter);
  await message(page).fill(retro.message);
  await star(page, 5).check();
  await retroShare(page).click();
  await expect(sharedNote(page)).toBeVisible();
}

async function fillQuestionnaire(page: Page) {
  await role(page).fill(questionnaire.role);
  await concern(page).fill(questionnaire.concern);
  await page.getByLabel('질문 1', { exact: true }).fill(questionnaire.questions[0]);
  await page.getByLabel('질문 2', { exact: true }).fill(questionnaire.questions[1]);
}

// AC: US-2-4/AC-1
test('AC-1 · 최종 달성률 확인: 홈에서 [성장 회고]를 탭하면 80%와 빈 회고가 보인다', async ({ page }) => {
  await seed(page, { ...PLAN, 'mentoring.actionPlan': actionPlan });
  await page.goto('/home');
  await retroLink(page).click();

  await expect(page).toHaveURL(/\/retro$/);
  await expect(heading(page, '성장 회고')).toBeVisible();
  await expect(page.getByText('Mina와의 액션 플랜 · 기간 종료')).toBeVisible();
  await expect(page.getByText('80%', { exact: true })).toBeVisible();
  await expect(page.getByRole('progressbar')).toHaveAttribute('value', '80');
  await expect(page.getByText('최종 달성률 · 자동 집계')).toBeVisible();
  await expect(beforeAfter(page)).toHaveValue('');
  await expect(message(page)).toHaveValue('');
  await expect(rating(page).getByRole('radio')).toHaveCount(5);
  await expect(rating(page).getByRole('radio', { checked: true })).toHaveCount(0);

  // 스마트폰 폭에서 화면이 옆으로 넘치지 않는다.
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

// AC: US-2-4/AC-2
test('AC-2 · 필수 항목을 채워야 공유한다: 회고와 만족도가 있어야 켜진다', async ({ page }) => {
  await seed(page, PLAN);
  await openRetro(page);
  await expect(retroShare(page)).toBeDisabled();

  await beforeAfter(page).fill(retro.beforeAfter);
  await expect(retroShare(page)).toBeDisabled();

  await beforeAfter(page).fill('   ');
  await star(page, 5).check();
  await expect(retroShare(page)).toBeDisabled();

  await beforeAfter(page).fill(retro.beforeAfter);
  await expect(message(page)).toHaveValue('');
  await expect(retroShare(page)).toBeEnabled();
});

// AC: US-2-4/AC-3
test('AC-3 · 회고 작성과 공유: 공유하면 안내가 보이고 새로 고침해도 남는다', async ({ page }) => {
  await seed(page, PLAN);
  await shareRetro(page);
  await expect(score(page, 5)).toBeVisible();

  await page.reload();
  await expect(beforeAfter(page)).toHaveValue(retro.beforeAfter);
  await expect(message(page)).toHaveValue(retro.message);
  await expect(star(page, 5)).toBeChecked();
  await expect(score(page, 5)).toBeVisible();
  await expect(sharedNote(page)).toBeVisible();
});

// AC: US-2-4/AC-4
test('AC-4 · 자동 임시 저장: 저장 시각이 보이고 새로 고침해도 남는다', async ({ page }) => {
  await seed(page, PLAN);
  await openRetro(page);
  await beforeAfter(page).fill(retro.beforeAfter);
  await star(page, 4).check();
  await expect(page.getByText('자동 임시 저장됨 · 오후 7:00')).toBeVisible();

  await page.reload();
  await expect(beforeAfter(page)).toHaveValue(retro.beforeAfter);
  await expect(star(page, 4)).toBeChecked();
  await expect(score(page, 4)).toBeVisible();
  await expect(sharedNote(page)).toBeHidden();
});

// AC: US-2-4/AC-5
test('AC-5 · 공유한 뒤 고쳐 다시 공유: 다시 공유해야 질문지의 요약이 바뀐다', async ({ page }) => {
  await seed(page, PLAN_AND_BOOKING);
  await shareRetro(page);
  await star(page, 3).check();

  await openQuestionnaire(page);
  await expect(summaryLine(page, 5)).toBeVisible();

  await openRetro(page);
  await expect(star(page, 3)).toBeChecked();
  await retroShare(page).click();
  await expect(sharedNote(page)).toBeVisible();

  await openQuestionnaire(page);
  await expect(summaryLine(page, 3)).toBeVisible();
});

// AC: US-2-4/AC-6
test('AC-6 · 기간이 끝나지 않으면 회고를 열지 않음: 23:59부터 열 수 있다', async ({ page }) => {
  await seed(page, { ...PLAN, 'mentoring.actionPlan': actionPlan }, BEFORE_END);
  await page.goto('/retro');
  await expect(page).toHaveURL(/\/home$/);
  await expect(heading(page, '홈')).toBeVisible();
  await expect(retroLink(page)).toHaveCount(0);

  await page.clock.setFixedTime(new Date(AT_END));
  await page.reload();
  await expect(retroLink(page)).toBeVisible();
  await openRetro(page);
  await expect(page).toHaveURL(/\/retro$/);

  await page.evaluate(() => localStorage.removeItem('mentoring.endedPlan'));
  await page.goto('/retro');
  await expect(page).toHaveURL(/\/home$/);
  await expect(heading(page, '홈')).toBeVisible();
  await expect(retroLink(page)).toHaveCount(0);
});

// AC: US-2-4/AC-7
test('AC-7 · 질문지에 회고 불러오기: 회차와 체크박스가 보이고 켠 상태가 남는다', async ({ page }) => {
  await seed(page, PLAN_AND_BOOKING);
  await shareRetro(page);
  await openQuestionnaire(page);

  await expect(page.getByText('Mina · 2회차 세션 · 화 19:00 · 온라인 · 세션까지 24시간')).toBeVisible();
  await expect(attach(page)).not.toBeChecked();
  await expect(summaryLine(page, 5)).toBeVisible();

  await attach(page).check();
  await expect(role(page)).toBeVisible();
  await fillQuestionnaire(page);
  await role(page).fill('');
  await expect(questionnaireShare(page)).toBeDisabled();
  await role(page).fill(questionnaire.role);
  await questionnaireShare(page).click();
  await expect(sharedNote(page)).toBeVisible();

  await page.reload();
  await expect(attach(page)).toBeChecked();
  await expect(sharedNote(page)).toBeVisible();
});

// AC: US-2-4/AC-8
test('AC-8 · 불러올 회고가 없는 예약: Hana 예약과 공유 전에는 옵션과 회차가 없다', async ({ page }) => {
  await seed(page, { ...PLAN, 'mentoring.bookings': [booking, hanaBooking] });
  await openRetro(page);
  await beforeAfter(page).fill(retro.beforeAfter);
  await star(page, 5).check();

  await openQuestionnaire(page);
  await expect(page.getByRole('checkbox')).toHaveCount(0);
  await expect(page.getByText(/회차/)).toHaveCount(0);

  await openRetro(page);
  await retroShare(page).click();
  await expect(sharedNote(page)).toBeVisible();

  await openQuestionnaire(page, 'b-202');
  await expect(page.getByRole('checkbox')).toHaveCount(0);
  await expect(page.getByText(/회차/)).toHaveCount(0);

  // 같은 회고가 Mina 예약에는 보인다.
  await openQuestionnaire(page);
  await expect(attach(page)).toBeVisible();
});

// AC: US-2-4/AC-9
test('AC-9 · 잠긴 질문지의 불러오기: 켜진 채로 보이지만 바꿀 수 없다', async ({ page }) => {
  await seed(page, PLAN_AND_BOOKING);
  await shareRetro(page);
  await openQuestionnaire(page);
  await attach(page).check();
  await fillQuestionnaire(page);
  await questionnaireShare(page).click();
  await expect(sharedNote(page)).toBeVisible();

  await page.clock.setFixedTime(new Date(NOW_LOCKED));
  await openQuestionnaire(page);
  await expect(attach(page)).toBeChecked();
  await expect(attach(page)).toBeDisabled();
});
