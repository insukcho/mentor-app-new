import { test, expect, type Page } from '@playwright/test';
import { goals as periodGoals, settings } from '../fixtures/goals';

// [US 2-3] 실행 목표 알림 받기 · intent/[US 2-3] 실행 목표 알림 받기/spec.md
// 데이터: AC-1 · AC-10은 tests/fixtures/goals.ts, 나머지는 mock-data-dev.md의 "US 2-3 · 알림"과 "US 2-2 · 오늘의 목표" fixture

const REVIEW = '사내 코드 리뷰 리드 참여';

const actionPlan = {
  mentor: 'Mina',
  goals: [
    { id: 'g1', text: '주 1회 아키텍처 문서 작성', done: true, today: false },
    { id: 'g2', text: REVIEW, done: false, today: true },
    { id: 'g3', text: '시스템 설계 책 1장씩 읽기', done: false, today: false },
    { id: 'g4', text: '이력서 프로젝트 3개 정리', done: false, today: false },
  ],
};

/** 오늘의 목표를 모두 완료한 액션 플랜 */
const donePlan = { ...actionPlan, goals: actionPlan.goals.map((goal) => (goal.today ? { ...goal, done: true } : goal)) };

/** tests/fixtures/goals.ts의 목표를 액션 플랜으로 옮긴 것 */
const periodPlan = {
  mentor: 'Mina',
  goals: periodGoals.map(({ title, ...goal }) => ({ ...goal, text: title, today: false })),
};

/** mock-data-dev.md의 reminderSetting. MON · WED · FRI를 "월" · "수" · "금"으로 적는다. */
const reminderSetting = { days: ['월', '수', '금'], time: '08:30' };

type Setup = { now: string; path: string; plan: object; setting?: object };

/** 시계를 서울 시각 now에 두고 저장된 데이터를 넣은 뒤 화면을 연다. 키가 없을 때만 넣어 새로 고침에도 지워지지 않게 한다. */
async function open(page: Page, { now, path, plan, setting }: Setup) {
  await page.addInitScript(
    (entries) => {
      for (const [key, value] of entries) {
        if (value && !localStorage.getItem(key)) localStorage.setItem(key, value);
      }
    },
    [
      ['mentoring.actionPlan', JSON.stringify(plan)],
      ['mentoring.reminderSetting', setting ? JSON.stringify(setting) : ''],
    ],
  );
  await page.clock.install({ time: new Date(`${now}:00+09:00`) });
  await page.goto(path);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
}

const heading = (page: Page) => page.getByRole('heading', { name: '알림 설정', exact: true });
/** 알림 배너는 탭할 수 있는 버튼이다. 미리보기 카드는 버튼이 아니다. */
const banner = (page: Page) => page.getByRole('button', { name: '탭하면 액션 플랜 화면으로 이동' });
const preview = (page: Page) => page.getByRole('region', { name: '알림 미리보기' });
const day = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const time = (page: Page) => page.getByLabel('시간', { exact: true });

async function expectDays(page: Page, selected: string[]) {
  for (const name of ['월', '화', '수', '목', '금', '토', '일']) {
    await expect(day(page, name)).toHaveAttribute('aria-pressed', String(selected.includes(name)));
  }
}

// AC: US-2-3/AC-1
test('AC-1 · 실행 목표 알림: 수요일 21:30이 되면 남은 목표 3개를 배너로 안내한다', async ({ page }) => {
  await open(page, { now: '2026-12-16T21:29', path: '/home', plan: periodPlan, setting: settings });
  await expect(banner(page)).toHaveCount(0);

  await page.clock.runFor('01:05');

  await expect(banner(page)).toContainText('멘토링 · 수 21:30');
  await expect(banner(page)).toContainText('오늘 실천할 멘토링 목표가 3개 남아 있어요!');
});

// AC: US-2-3/AC-2
test('AC-2 · 요일과 시간 바꾸기: 바꾼 요일과 시간이 미리보기에 보이고 새로 고침해도 남는다', async ({ page }) => {
  await open(page, { now: '2026-12-07T08:00', path: '/reminders', plan: actionPlan });
  await day(page, '화').click();
  await day(page, '목').click();
  await time(page).fill('09:00');

  await expectDays(page, ['월', '수', '금']);
  await expect(preview(page)).toContainText('멘토링 · 월 09:00');

  await page.reload();
  await expectDays(page, ['월', '수', '금']);
  await expect(time(page)).toHaveValue('09:00');
});

// AC: US-2-3/AC-3
test('AC-3 · 기본 알림 설정 확인: 홈에서 열면 평일 08:30과 미리보기가 보인다', async ({ page }) => {
  await open(page, { now: '2026-12-07T08:00', path: '/home', plan: actionPlan });
  await page.getByRole('link', { name: '알림 설정' }).click();

  await expect(page).toHaveURL(/\/reminders$/);
  await expect(heading(page)).toBeVisible();
  await expectDays(page, ['월', '화', '수', '목', '금']);
  await expect(time(page)).toHaveValue('08:30');
  await expect(page.getByText('내 현지 시간 (서울, UTC+9)')).toBeVisible();
  await expect(preview(page)).toContainText('멘토링 · 월 08:30');
  await expect(preview(page)).toContainText('오늘 실천할 멘토링 목표가 1개 남아 있어요!');
  await expect(preview(page)).toContainText('탭하면 액션 플랜 화면으로 이동');
  await expect(page.getByText('오늘의 미완료 목표가 없으면 알림을 보내지 않습니다.')).toBeVisible();
});

// AC: US-2-3/AC-4
test('AC-4 · 알림에서 액션 플랜으로 이동: 배너를 탭하면 홈이 열리고 배너가 사라진다', async ({ page }) => {
  await open(page, { now: '2026-12-07T08:30', path: '/mentors', plan: actionPlan, setting: reminderSetting });
  await banner(page).click();

  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByRole('region', { name: '오늘의 목표' }).getByText(REVIEW)).toBeVisible();
  await expect(banner(page)).toHaveCount(0);
});

// AC: US-2-3/AC-5
test('AC-5 · 미완료 목표가 없으면 알림 없음: 08:30이 되어도 배너가 보이지 않는다', async ({ page }) => {
  await open(page, { now: '2026-12-07T08:00', path: '/reminders', plan: donePlan, setting: reminderSetting });
  await expect(heading(page)).toBeVisible();

  await page.clock.runFor('31:00');

  await expect(banner(page)).toHaveCount(0);
});

// AC: US-2-3/AC-6
test('AC-6 · 고르지 않은 요일에는 알림 없음: 화요일 08:30이 되어도 배너가 보이지 않는다', async ({ page }) => {
  await open(page, { now: '2026-12-08T08:00', path: '/reminders', plan: actionPlan, setting: reminderSetting });
  await expect(heading(page)).toBeVisible();

  await page.clock.runFor('31:00');

  await expect(banner(page)).toHaveCount(0);
});

// AC: US-2-3/AC-7
test('AC-7 · 놓친 알림을 같은 날 한 번 받기: 09:10에 열면 보이고 새로 고침하면 보이지 않는다', async ({ page }) => {
  await open(page, { now: '2026-12-07T09:10', path: '/home', plan: actionPlan, setting: reminderSetting });
  await expect(banner(page)).toContainText('멘토링 · 월 08:30');
  await expect(banner(page)).toContainText('오늘 실천할 멘토링 목표가 1개 남아 있어요!');

  await page.reload();
  await expect(page.getByRole('heading', { name: '홈', exact: true })).toBeVisible();
  await page.clock.runFor('01:00');
  await expect(banner(page)).toHaveCount(0);
});

// AC: US-2-3/AC-8
test('AC-8 · 이미 지난 시각으로 바꾸면 다음 알림부터 받기: 오늘은 배너가 보이지 않는다', async ({ page }) => {
  const setting = { ...reminderSetting, time: '09:30' };
  await open(page, { now: '2026-12-07T09:00', path: '/reminders', plan: actionPlan, setting });
  await time(page).fill('08:30');

  await expect(preview(page)).toContainText('멘토링 · 수 08:30');
  await page.clock.runFor('01:00');
  await expect(banner(page)).toHaveCount(0);

  await page.reload();
  await expect(time(page)).toHaveValue('08:30');
  await page.clock.runFor('01:00');
  await expect(banner(page)).toHaveCount(0);
});

// AC: US-2-3/AC-9
test('AC-9 · 보낼 알림이 없는 미리보기: 요일을 모두 풀면 카드 대신 안내가 보인다', async ({ page }) => {
  await open(page, { now: '2026-12-07T08:00', path: '/reminders', plan: actionPlan, setting: reminderSetting });
  for (const name of reminderSetting.days) await day(page, name).click();

  await expectDays(page, []);
  await expect(preview(page).getByText('보낼 알림이 없습니다.')).toBeVisible();
  await expect(preview(page).getByText('탭하면 액션 플랜 화면으로 이동')).toHaveCount(0);
});

// AC: US-2-3/AC-9
test('AC-9 · 보낼 알림이 없는 미리보기: 오늘의 목표를 모두 완료했으면 같은 안내가 보인다', async ({ page }) => {
  await open(page, { now: '2026-12-07T08:00', path: '/reminders', plan: donePlan, setting: reminderSetting });

  await expect(preview(page).getByText('보낼 알림이 없습니다.')).toBeVisible();
  await expect(preview(page).getByText('탭하면 액션 플랜 화면으로 이동')).toHaveCount(0);
});

// AC: US-2-3/AC-10
test('AC-10 · 기간 안의 목표를 홈에서 보기: 오늘이 기간 안인 목표만 오늘의 목표에 보인다', async ({ page }) => {
  await open(page, { now: '2026-12-16T21:00', path: '/home', plan: periodPlan, setting: settings });
  const checkboxes = (name: string) => page.getByRole('region', { name }).getByRole('checkbox');

  await expect(checkboxes('오늘의 목표')).toHaveCount(5);
  for (const title of ['DDIA 3장', 'README 정리', '회고 발표', '이력서 갱신', '리뷰 질문']) {
    await expect(page.getByRole('region', { name: '오늘의 목표' }).getByRole('checkbox', { name: title })).toBeVisible();
  }
  await expect(checkboxes('다른 목표')).toHaveCount(2);
  for (const title of ['알고리즘 3문제', '블로그 초안']) {
    await expect(page.getByRole('region', { name: '다른 목표' }).getByRole('checkbox', { name: title })).toBeVisible();
  }
});


// 인수 조건에는 없지만 리팩터링 전후로 같아야 하는 배너의 지금 동작을 고정한다.
test.describe('알림 배너의 지금 동작', () => {
  const goal = (page: Page, name: string) => page.getByRole('checkbox', { name });
  const everyDay = ['월', '화', '수', '목', '금', '토', '일'];

  test('배너가 보이는 동안 목표를 완료하면 개수를 맞추고, 모두 완료하면 닫고 그날은 다시 띄우지 않는다', async ({ page }) => {
    await open(page, { now: '2026-12-16T21:30', path: '/home', plan: periodPlan, setting: settings });
    await expect(banner(page)).toContainText('3개 남아 있어요!');

    await goal(page, 'DDIA 3장').click();
    await page.clock.runFor('00:02');
    await expect(banner(page)).toContainText('멘토링 · 수 21:30');
    await expect(banner(page)).toContainText('2개 남아 있어요!');

    await goal(page, 'README 정리').click();
    await goal(page, '리뷰 질문').click();
    await page.clock.runFor('00:02');
    await expect(banner(page)).toHaveCount(0);

    await goal(page, '리뷰 질문').click();
    await page.clock.runFor('01:00');
    await expect(banner(page)).toHaveCount(0);
  });

  test('알림 시각에 남은 목표가 없었으면 그 뒤에 목표가 생겨도 그날은 띄우지 않는다', async ({ page }) => {
    await open(page, { now: '2026-12-07T08:30', path: '/home', plan: donePlan, setting: reminderSetting });
    await goal(page, REVIEW).click();
    await expect(goal(page, REVIEW)).not.toBeChecked();

    await page.clock.runFor('01:00');
    await expect(banner(page)).toHaveCount(0);
  });

  test('서울 날짜가 바뀌면 남은 목표가 있어도 배너를 닫는다', async ({ page }) => {
    await open(page, { now: '2026-12-07T23:58', path: '/home', plan: actionPlan, setting: reminderSetting });
    await page.clock.runFor('01:00');
    await expect(banner(page)).toContainText('멘토링 · 월 08:30');

    await page.clock.runFor('01:05');
    await expect(banner(page)).toHaveCount(0);
  });

  test('날이 바뀌는 순간이 다음 알림 시각이면 그날의 배너로 바꾼다', async ({ page }) => {
    const setting = { days: everyDay, time: '00:00' };
    await open(page, { now: '2026-12-07T23:59', path: '/home', plan: actionPlan, setting });
    await expect(banner(page)).toContainText('멘토링 · 월 00:00');

    await page.clock.runFor('01:05');
    await expect(banner(page)).toContainText('멘토링 · 화 00:00');
  });

  test('배너를 탭하면 그날은 다시 띄우지 않고, 앱을 계속 열어 두면 다음 알림 날에 띄운다', async ({ page }) => {
    await open(page, { now: '2026-12-07T08:30', path: '/mentors', plan: actionPlan, setting: reminderSetting });
    await banner(page).click();
    await page.clock.runFor('01:00');
    await expect(banner(page)).toHaveCount(0);

    await page.clock.fastForward('48:00:00');
    await expect(banner(page)).toContainText('멘토링 · 수 08:30');
  });

  test('배너가 보이는 동안 알림 시간을 바꿔도 배너의 시각은 그대로고 그날은 다시 띄우지 않는다', async ({ page }) => {
    await open(page, { now: '2026-12-07T08:30', path: '/reminders', plan: actionPlan, setting: reminderSetting });
    await expect(banner(page)).toContainText('멘토링 · 월 08:30');

    await time(page).fill('08:32');
    await page.clock.runFor('03:00');
    await expect(banner(page)).toHaveCount(1);
    await expect(banner(page)).toContainText('멘토링 · 월 08:30');
  });

  test('바뀐 것이 없으면 배너를 다시 그리지 않아 포커스가 남는다', async ({ page }) => {
    await open(page, { now: '2026-12-07T08:30', path: '/home', plan: actionPlan, setting: reminderSetting });
    await banner(page).focus();

    await page.clock.runFor('00:05');
    await expect(banner(page)).toBeFocused();
  });
});

type Permission = 'default' | 'granted' | 'denied';
type FakeNotification = { title: string; body: string; closed: boolean; onclick: (() => void) | null };
type FakeWindow = { notifications: FakeNotification[]; permissionRequests: number; focused: number };

/** 브라우저 알림을 기록만 하는 가짜로 바꾼다. 권한은 permission에서 시작하고, 요청하면 answer가 된다. */
async function fakeNotifications(page: Page, permission: Permission, answer: Permission = permission) {
  await page.addInitScript(
    ([initial, next]) => {
      const fake = Object.assign(window, { notifications: [], permissionRequests: 0, focused: 0 }) as unknown as FakeWindow;
      window.focus = () => void fake.focused++;
      class Fake {
        static permission = initial;
        static requestPermission() {
          fake.permissionRequests++;
          return Promise.resolve((Fake.permission = next));
        }
        body: string;
        closed = false;
        onclick: (() => void) | null = null;
        constructor(public title: string, options: NotificationOptions = {}) {
          this.body = options.body ?? '';
          fake.notifications.push(this);
        }
        close() {
          this.closed = true;
        }
      }
      Object.defineProperty(window, 'Notification', { value: Fake, configurable: true });
    },
    [permission, answer] as const,
  );
}

/** 지금까지 띄운 브라우저 알림 */
const notifications = (page: Page) =>
  page.evaluate(() =>
    (window as unknown as FakeWindow).notifications.map(({ title, body, closed }) => ({ text: `${title}\n${body}`, closed })),
  );
const openNotifications = async (page: Page) => (await notifications(page)).filter(({ closed }) => !closed).length;
const permissionRequests = (page: Page) => page.evaluate(() => (window as unknown as FakeWindow).permissionRequests);
const enable = (page: Page) => page.getByRole('button', { name: '브라우저 알림 켜기' });
const ENABLED = '브라우저 알림이 켜져 있습니다.';
const DENIED = '브라우저 설정에서 알림을 허용해야 받을 수 있습니다.';

// AC: US-2-3/AC-11
test('AC-11 · 브라우저 알림 켜기: 버튼을 탭해 허용하면 켜져 있다는 문구가 보인다', async ({ page }) => {
  await fakeNotifications(page, 'default', 'granted');
  await open(page, { now: '2026-12-07T08:00', path: '/reminders', plan: actionPlan, setting: reminderSetting });
  await expect(enable(page)).toBeVisible();
  expect(await permissionRequests(page)).toBe(0);

  await enable(page).click();

  await expect(page.getByText(ENABLED)).toBeVisible();
  await expect(enable(page)).toHaveCount(0);
  expect(await permissionRequests(page)).toBe(1);
});

// AC: US-2-3/AC-12
test('AC-12 · 브라우저 알림 권한을 거부함: 안내가 보이고 08:30에 알림 배너만 보인다', async ({ page }) => {
  await fakeNotifications(page, 'default', 'denied');
  await open(page, { now: '2026-12-07T08:00', path: '/reminders', plan: actionPlan, setting: reminderSetting });
  await enable(page).click();

  await expect(page.getByText(DENIED)).toBeVisible();
  await expect(enable(page)).toHaveCount(0);

  await page.clock.runFor('31:00');
  await expect(banner(page)).toHaveCount(1);
  expect(await notifications(page)).toEqual([]);
});

// AC: US-2-3/AC-12
test('AC-12 · 브라우저 알림을 지원하지 않는 브라우저: 버튼과 문구 없이 알림 배너만 보인다', async ({ page }) => {
  await page.addInitScript(() => Reflect.deleteProperty(window, 'Notification'));
  await open(page, { now: '2026-12-07T08:30', path: '/reminders', plan: actionPlan, setting: reminderSetting });

  expect(await page.evaluate(() => 'Notification' in window)).toBe(false);
  await expect(banner(page)).toHaveCount(1);
  await expect(enable(page)).toHaveCount(0);
  await expect(page.getByText(ENABLED)).toHaveCount(0);
  await expect(page.getByText(DENIED)).toHaveCount(0);
});

// AC: US-2-3/AC-13
test('AC-13 · 브라우저 알림 받기: 08:30이 되면 알림 배너와 함께 한 번 뜬다', async ({ page }) => {
  await fakeNotifications(page, 'granted');
  await open(page, { now: '2026-12-07T08:00', path: '/home', plan: actionPlan, setting: reminderSetting });
  expect(await notifications(page)).toEqual([]);

  await page.clock.runFor('31:00');

  await expect(banner(page)).toHaveCount(1);
  const shown = await notifications(page);
  expect(shown).toHaveLength(1);
  expect(shown[0].closed).toBe(false);
  expect(shown[0].text).toContain('멘토링 · 월 08:30');
  expect(shown[0].text).toContain('오늘 실천할 멘토링 목표가 1개 남아 있어요!');
});

// AC: US-2-3/AC-13
test('AC-13 · 브라우저 알림 받기: 알림 배너가 뜨지 않으면 브라우저 알림도 뜨지 않는다', async ({ page, context }) => {
  const missed: Setup[] = [
    { now: '2026-12-07T08:00', path: '/home', plan: donePlan, setting: reminderSetting },
    { now: '2026-12-08T08:00', path: '/home', plan: actionPlan, setting: reminderSetting },
    { now: '2026-12-07T09:00', path: '/home', plan: actionPlan, setting: { ...reminderSetting, savedAt: '2026-12-07T00:00:00.000Z' } },
  ];
  await page.close();
  for (const setup of missed) {
    const tab = await context.newPage();
    await tab.addInitScript(() => {
      if (!sessionStorage.getItem('cleared')) localStorage.clear();
      sessionStorage.setItem('cleared', 'true');
    });
    await fakeNotifications(tab, 'granted');
    await open(tab, setup);
    await tab.clock.runFor('31:00');
    await expect(banner(tab)).toHaveCount(0);
    expect(await notifications(tab)).toEqual([]);
    await tab.close();
  }
});

// AC: US-2-3/AC-13
test('AC-13 · 브라우저 알림 받기: 새로 고침하면 같은 날 다시 뜨지 않는다', async ({ page }) => {
  await fakeNotifications(page, 'granted');
  await open(page, { now: '2026-12-07T09:10', path: '/home', plan: actionPlan, setting: reminderSetting });
  expect(await openNotifications(page)).toBe(1);

  await page.reload();
  await expect(page.getByRole('heading', { name: '홈', exact: true })).toBeVisible();
  await page.clock.runFor('01:00');
  expect(await notifications(page)).toEqual([]);
});

// AC: US-2-3/AC-13
test('AC-13 · 브라우저 알림 받기: 목표를 모두 완료하면 브라우저 알림도 닫힌다', async ({ page }) => {
  await fakeNotifications(page, 'granted');
  await open(page, { now: '2026-12-07T08:30', path: '/home', plan: actionPlan, setting: reminderSetting });
  expect(await openNotifications(page)).toBe(1);

  await page.getByRole('checkbox', { name: REVIEW }).click();
  await page.clock.runFor('00:02');
  await expect(banner(page)).toHaveCount(0);
  expect(await openNotifications(page)).toBe(0);
});

// AC: US-2-3/AC-13
test('AC-13 · 브라우저 알림 받기: 날이 바뀌면 브라우저 알림도 닫힌다', async ({ page }) => {
  await fakeNotifications(page, 'granted');
  await open(page, { now: '2026-12-07T23:58', path: '/home', plan: actionPlan, setting: reminderSetting });
  expect(await openNotifications(page)).toBe(1);

  await page.clock.runFor('02:05');
  await expect(banner(page)).toHaveCount(0);
  expect(await openNotifications(page)).toBe(0);
});

// AC: US-2-3/AC-14
test('AC-14 · 알림 하나를 탭하면 둘 다 닫기: 브라우저 알림을 탭하면 앱 탭이 앞으로 나오고 홈이 열린다', async ({ page }) => {
  await fakeNotifications(page, 'granted');
  await open(page, { now: '2026-12-07T08:30', path: '/reminders', plan: actionPlan, setting: reminderSetting });
  await expect(banner(page)).toHaveCount(1);
  expect(await openNotifications(page)).toBe(1);

  await page.evaluate(() => (window as unknown as FakeWindow).notifications[0].onclick?.());

  await expect(page).toHaveURL(/\/home$/);
  expect(await page.evaluate(() => (window as unknown as FakeWindow).focused)).toBe(1);
  await expect(banner(page)).toHaveCount(0);
  expect(await openNotifications(page)).toBe(0);
});

// AC: US-2-3/AC-14
test('AC-14 · 알림 하나를 탭하면 둘 다 닫기: 알림 배너를 탭해도 홈이 열리고 브라우저 알림이 닫힌다', async ({ page }) => {
  await fakeNotifications(page, 'granted');
  await open(page, { now: '2026-12-07T08:30', path: '/reminders', plan: actionPlan, setting: reminderSetting });
  expect(await openNotifications(page)).toBe(1);

  await banner(page).click();

  await expect(page).toHaveURL(/\/home$/);
  await expect(banner(page)).toHaveCount(0);
  expect(await openNotifications(page)).toBe(0);
});
