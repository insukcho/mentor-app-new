import { progress } from '../action-plan/progress';
import type { ActionPlan, Goal } from '../action-plan/store';
import { isTodayGoal } from '../action-plan/today';
import { el } from '../dom';
import { toUrl } from '../router';

export type HomeActions = {
  /** 기간이 끝난 액션 플랜이 있으면 [성장 회고] 링크를 보여 준다. (US-2-4/AC-1 · AC-6) */
  retroAvailable: boolean;
  /** 지금 시각. 기간이 있는 목표가 오늘의 목표인지 판단할 때 쓴다. */
  now: () => Date;
  /** 체크박스를 탭하면 부른다. 저장한 액션 플랜을 돌려준다. */
  onToggleDone: (goalId: string) => ActionPlan | undefined;
  /** [오늘로]를 탭하면 부른다. 저장한 액션 플랜을 돌려준다. */
  onMoveToToday: (goalId: string) => ActionPlan | undefined;
};

function planSummary(plan: ActionPlan): HTMLElement {
  const { done, total, percent } = progress(plan);
  const bar = el('progress', { max: 100, value: percent });
  bar.setAttribute('aria-label', '액션 플랜 달성률');
  return el(
    'div',
    { className: 'plan-summary' },
    el('p', { className: 'plan-summary__title' }, `멘토링 액션 플랜 · ${plan.mentor}`),
    el('div', { className: 'plan-summary__progress' }, bar, el('strong', {}, `${percent}%`)),
    el('p', { className: 'plan-summary__count' }, `${total}개 중 ${done}개 완료 · 탭하면 바로 갱신`),
  );
}

const checkboxId = (goalId: string) => `goal-${goalId}`;

function goalRow(goal: Goal, today: boolean, onToggle: (goalId: string) => void, onMove: (goalId: string) => void): HTMLLIElement {
  const checkbox = el('input', { type: 'checkbox', id: checkboxId(goal.id), checked: goal.done });
  checkbox.addEventListener('change', () => onToggle(goal.id));
  const row = el('li', { className: 'plan-goal' }, el('label', {}, checkbox, el('span', { className: 'plan-goal__text' }, goal.text)));
  if (today) {
    row.append(el('span', { className: 'plan-goal__today' }, '오늘'));
  } else if (!goal.done) {
    const move = el('button', { type: 'button', className: 'plan-goal__move' }, '오늘로');
    move.addEventListener('click', () => onMove(goal.id));
    row.append(move);
  }
  return row;
}

function goalSection(id: string, title: string, rows: HTMLLIElement[]): HTMLElement {
  const section = el(
    'section',
    { className: `goals goals--${id}` },
    el('h2', { id: `goals-${id}` }, title),
    el('ul', {}, ...rows),
  );
  section.setAttribute('aria-labelledby', `goals-${id}`);
  return section;
}

/** 홈 화면 (와이어프레임 today-goals) */
export function mountHome(root: HTMLElement, plan: ActionPlan, actions: HomeActions): void {
  /** 바뀐 액션 플랜으로 다시 그리고, 다시 그리며 사라진 포커스를 바꾼 목표의 체크박스로 되돌린다. */
  const update = (goalId: string, next: ActionPlan | undefined) => {
    if (!next) return;
    mountHome(root, next, actions);
    document.getElementById(checkboxId(goalId))?.focus();
  };
  const now = actions.now();
  const isToday = (goal: Goal) => isTodayGoal(goal, now);
  const row = (goal: Goal) =>
    goalRow(
      goal,
      isToday(goal),
      (id) => update(id, actions.onToggleDone(id)),
      (id) => update(id, actions.onMoveToToday(id)),
    );

  root.replaceChildren(
    el('h1', {}, '홈'),
    planSummary(plan),
    ...(actions.retroAvailable ? [el('a', { href: toUrl('/retro'), className: 'retro-link' }, '성장 회고')] : []),
    el('a', { href: toUrl('/reminders'), className: 'reminder-link' }, '알림 설정'),
    goalSection('today', '오늘의 목표', plan.goals.filter(isToday).map(row)),
    goalSection('other', '다른 목표', plan.goals.filter((goal) => !isToday(goal)).map(row)),
  );
}
