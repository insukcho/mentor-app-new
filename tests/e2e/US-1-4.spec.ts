import { test, expect, type Page } from '@playwright/test';

// [US 1-4] 사전 질문지 작성·공유하기 · intent/[US 1-4] 사전 질문지 작성·공유하기/spec.md
// 데이터: mock-data-dev.md "US 1-4 · 사전 질문지" fixture · 시계는 fixture의 now로 고정한다

const NOW = '2026-12-07T19:00:00+09:00';
const NOW_1H30 = '2026-12-08T17:30:00+09:00';
const NOW_2H = '2026-12-08T17:00:00+09:00';

const booking = { id: 'b-201', mentor: 'Mina', at: '2026-12-08T19:00+09:00', mode: 'online', status: 'CONFIRMED' };
const questionnaire = {
  role: '빅테크 2년차 백엔드 · Java, Spring, AWS',
  concern: '시니어 백엔드로 가려면 지금 무엇에 집중해야 할지 모르겠어요.',
  questions: ['시스템 설계는 어떻게 공부하셨나요?', '2년차에 꼭 해 봐야 할 경험은 무엇인가요?'],
};

/** 확정 예약 b-201을 넣고 질문지 화면을 연다. 키가 없을 때만 넣어 새로 고침에도 지워지지 않게 한다. */
async function openQuestionnaire(page: Page, now = NOW, shared = false) {
  await page.addInitScript(
    ({ booking, shared, questionnaire, now }) => {
      if (!localStorage.getItem('mentoring.bookings')) {
        localStorage.setItem('mentoring.bookings', JSON.stringify([booking]));
        if (shared) {
          const at = new Date(now).toISOString();
          const value = { ...questionnaire, questions: [...questionnaire.questions, ''], savedAt: at, sharedAt: at };
          localStorage.setItem('mentoring.questionnaires', JSON.stringify({ [booking.id]: value }));
        }
      }
    },
    { booking, shared, questionnaire, now: '2026-12-07T19:00:00+09:00' },
  );
  await page.clock.setFixedTime(new Date(now));
  await page.goto('/bookings/b-201/questionnaire');
  await expect(page.getByRole('heading', { name: '사전 질문지' })).toBeVisible();
}

const role = (page: Page) => page.getByLabel('현재 직무 · 기술 스택');
const concern = (page: Page) => page.getByLabel('가장 해결하고 싶은 커리어 고민');
const question = (page: Page, n: number) => page.getByLabel(`질문 ${n}`, { exact: true });
const shareButton = (page: Page) => page.getByRole('button', { name: '멘토에게 공유하기' });
const sharedNote = (page: Page) => page.getByText('멘토에게 공유했어요.');

async function fillAndShare(page: Page) {
  await role(page).fill(questionnaire.role);
  await concern(page).fill(questionnaire.concern);
  await question(page, 1).fill(questionnaire.questions[0]);
  await question(page, 2).fill(questionnaire.questions[1]);
  await shareButton(page).click();
}

// AC: US-1-4/AC-1
test('AC-1 · 질문지 작성과 공유: 공유하면 안내가 보이고 새로 고침해도 남는다', async ({ page }) => {
  await openQuestionnaire(page);
  await expect(page.getByText('Mina · 화 19:00 · 온라인 · 세션까지 24시간')).toBeVisible();

  await fillAndShare(page);
  await expect(sharedNote(page)).toBeVisible();

  await page.reload();
  await expect(sharedNote(page)).toBeVisible();
  await expect(role(page)).toHaveValue(questionnaire.role);
  await expect(concern(page)).toHaveValue(questionnaire.concern);
  await expect(question(page, 1)).toHaveValue(questionnaire.questions[0]);
  await expect(question(page, 2)).toHaveValue(questionnaire.questions[1]);
});

// AC: US-1-4/AC-2
test('AC-2 · 필수 항목을 모두 적어야 공유한다: 직무 · 고민 · 질문 1개가 있어야 켜진다', async ({ page }) => {
  await openQuestionnaire(page);
  await expect(shareButton(page)).toBeDisabled();
  await expect(page.getByLabel(/^질문 \d$/)).toHaveCount(3);

  await role(page).fill(questionnaire.role);
  await concern(page).fill(questionnaire.concern);
  await expect(shareButton(page)).toBeDisabled();

  await question(page, 1).fill(questionnaire.questions[0]);
  await expect(shareButton(page)).toBeEnabled();
});

// AC: US-1-4/AC-3
test('AC-3 · 자동 임시 저장: 적으면 저장 시각이 보이고 새로 고침해도 남는다', async ({ page }) => {
  await openQuestionnaire(page);
  await role(page).fill('빅테크 2년차 백엔드 · Java, Spring, AWS');
  await expect(page.getByText('자동 임시 저장됨 · 오후 7:00')).toBeVisible();

  await page.reload();
  await expect(role(page)).toHaveValue('빅테크 2년차 백엔드 · Java, Spring, AWS');
  await expect(sharedNote(page)).toBeHidden();
});

// AC: US-1-4/AC-4
test('AC-4 · 공유한 뒤 고쳐 다시 공유: 질문 3을 더해 다시 공유하면 새로 고침해도 남는다', async ({ page }) => {
  await openQuestionnaire(page);
  await fillAndShare(page);
  await expect(sharedNote(page)).toBeVisible();

  await question(page, 3).fill('이직과 사내 이동 중 무엇이 나을까요?');
  await shareButton(page).click();
  await expect(sharedNote(page)).toBeVisible();

  await page.reload();
  await expect(question(page, 3)).toHaveValue('이직과 사내 이동 중 무엇이 나을까요?');
});

// AC: US-1-4/AC-5
test('AC-5 · 세션 2시간 전 잠김: 수정 제한 안내와 읽기 전용이 보인다', async ({ page }) => {
  await openQuestionnaire(page, NOW_1H30, true);
  await expect(page.getByText('Mina · 화 19:00 · 온라인 · 세션까지 1시간 30분')).toBeVisible();
  await expect(page.getByText('원활한 상담 준비를 위해 세션 2시간 전부터는 질문지 수정이 제한됩니다.')).toBeVisible();

  await expect(role(page)).toHaveValue(questionnaire.role);
  await expect(role(page)).toBeDisabled();
  await expect(concern(page)).toHaveValue(questionnaire.concern);
  await expect(question(page, 1)).toHaveValue(questionnaire.questions[0]);
  await expect(question(page, 2)).toHaveValue(questionnaire.questions[1]);
  await expect(page.getByRole('button', { name: '읽기 전용' })).toBeDisabled();
  await expect(shareButton(page)).toHaveCount(0);
});

// AC: US-1-4/AC-6
test('AC-6 · 정확히 2시간 전도 잠김: 경계 시각에도 잠긴다', async ({ page }) => {
  await openQuestionnaire(page, NOW_2H, true);
  await expect(page.getByText('세션까지 2시간')).toBeVisible();
  await expect(page.getByText('원활한 상담 준비를 위해 세션 2시간 전부터는 질문지 수정이 제한됩니다.')).toBeVisible();
  await expect(role(page)).toBeDisabled();
  await expect(page.getByRole('button', { name: '읽기 전용' })).toBeDisabled();
});
