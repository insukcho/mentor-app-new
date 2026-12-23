import { progress } from '../action-plan/progress';
import type { ActionPlan, Goal } from '../action-plan/store';
import { el } from '../dom';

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

function goalRow(goal: Goal): HTMLLIElement {
  const checkbox = el('input', { type: 'checkbox', checked: goal.done });
  const row = el('li', { className: 'goal' }, el('label', {}, checkbox, el('span', { className: 'goal__text' }, goal.text)));
  if (goal.today) {
    row.append(el('span', { className: 'goal__today' }, '오늘'));
  } else if (!goal.done) {
    row.append(el('button', { type: 'button', className: 'goal__move' }, '오늘로'));
  }
  return row;
}

function goalSection(id: string, title: string, goals: Goal[]): HTMLElement {
  const section = el(
    'section',
    { className: `goals goals--${id}` },
    el('h2', { id: `goals-${id}` }, title),
    el('ul', {}, ...goals.map(goalRow)),
  );
  section.setAttribute('aria-labelledby', `goals-${id}`);
  return section;
}

/** 홈 화면 (와이어프레임 today-goals) */
export function mountHome(root: HTMLElement, plan: ActionPlan): void {
  root.replaceChildren(
    el('h1', {}, '홈'),
    planSummary(plan),
    goalSection('today', '오늘의 목표', plan.goals.filter((goal) => goal.today)),
    goalSection('other', '다른 목표', plan.goals.filter((goal) => !goal.today)),
  );
}
