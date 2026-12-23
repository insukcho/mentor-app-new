import { slotLabel } from '../booking/slots';
import type { Session } from '../data/sessions';
import { el } from '../dom';
import type { SaveResult } from '../goals/store';
import { MODE_LABELS } from './booking-complete';

export type SessionGoalsInput = {
  /** 지금 저장된 목표를 돌려준다. */
  goals: () => string[];
  /** 아래 입력칸의 [저장]을 누르면 부른다. */
  onAdd: (text: string) => SaveResult;
};

/** 목표 입력칸 · [저장] · 빈 목표 안내를 묶은 폼. 새 목표와 편집이 함께 쓴다. */
function goalForm(input: HTMLInputElement, errorId: string, onSubmit: (text: string) => SaveResult): HTMLFormElement {
  const error = el('p', { id: errorId, className: 'goal-error', hidden: true }, '목표를 입력해 주세요');
  error.setAttribute('role', 'alert');
  input.setAttribute('aria-describedby', errorId);

  const form = el(
    'form',
    { className: 'goal-form' },
    el('div', { className: 'goal-form__row' }, input, el('button', { type: 'submit' }, '저장')),
    error,
  );
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const result = onSubmit(input.value);
    const empty = !result.ok && result.reason === 'empty';
    error.hidden = !empty;
    input.setAttribute('aria-invalid', String(empty));
    if (empty) input.focus();
  });
  return form;
}

/** 세션 내역 화면 (와이어프레임 session-goals · session-goals-empty) */
export function mountSessionGoals(root: HTMLElement, session: Session, input: SessionGoalsInput): void {
  const summary = el(
    'p',
    { className: 'session-summary' },
    `${session.mentor} · ${slotLabel(session.at)} · ${MODE_LABELS[session.mode]} · `,
    el('strong', {}, '종료'),
  );

  const heading = el('h2', { id: 'goals-heading', className: 'goals-heading' }, '실행 목표');
  const list = el('ul', { className: 'goal-list' });
  list.setAttribute('aria-labelledby', heading.id);

  const newGoal = el('input', { type: 'text', placeholder: '목표를 입력하세요' });
  newGoal.setAttribute('aria-label', '새 목표');
  const addForm = goalForm(newGoal, 'new-goal-error', (text) => {
    const result = input.onAdd(text);
    if (result.ok) newGoal.value = '';
    refresh();
    return result;
  });

  const goalRow = (goal: string): HTMLLIElement =>
    el('li', { className: 'goal' }, el('span', {}, goal), el('button', { type: 'button', className: 'goal__edit' }, '편집'));

  const refresh = () => {
    list.replaceChildren(...input.goals().map(goalRow));
  };
  refresh();

  root.replaceChildren(el('h1', {}, '세션 내역'), summary, heading, list, addForm);
}
