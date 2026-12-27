import { el } from '../dom';
import { finalRate, type EndedPlan } from '../retro/ended-plan';

function rateCard(plan: EndedPlan): HTMLElement {
  const rate = finalRate(plan);
  const bar = el('progress', { max: 100, value: rate });
  bar.setAttribute('aria-label', '최종 달성률');
  return el(
    'div',
    { className: 'retro-rate' },
    el('p', { className: 'retro-rate__title' }, `${plan.mentor}와의 액션 플랜 · 기간 종료`),
    el('div', { className: 'retro-rate__progress' }, bar, el('strong', {}, `${rate}%`)),
    el('p', { className: 'retro-rate__note' }, '최종 달성률 · 자동 집계'),
  );
}

/** 성장 회고 화면 (와이어프레임 growth-retro) */
export function mountRetro(root: HTMLElement, plan: EndedPlan): void {
  root.replaceChildren(el('h1', {}, '성장 회고'), rateCard(plan));
}
