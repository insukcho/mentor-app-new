import { slotLabel } from '../booking/slots';
import type { Session } from '../data/sessions';
import { el } from '../dom';
import { MAX_GOALS, type SaveResult } from '../goals/store';
import { MODE_LABELS } from './booking-complete';

export type SessionGoalsInput = {
  /** 지금 저장된 목표를 돌려준다. */
  goals: () => string[];
  /** 아래 입력칸의 [저장]을 누르면 부른다. */
  onAdd: (text: string) => SaveResult;
  /** 편집 중인 목표 줄의 [저장]을 누르면 부른다. */
  onUpdate: (index: number, text: string) => SaveResult;
};

/** 목표 입력칸 · [저장] · 빈 목표 안내를 묶은 폼. 새 목표와 편집이 함께 쓴다. */
function goalForm(input: HTMLInputElement, errorId: string, onSubmit: (text: string) => SaveResult): HTMLFormElement {
  const error = el('p', { id: errorId, className: 'goal-error' });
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
    error.textContent = empty ? '목표를 입력해 주세요' : '';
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

  const fullNotice = el('p', { className: 'goal-full' }, `목표는 ${MAX_GOALS}개까지 기록할 수 있어요`);
  fullNotice.setAttribute('role', 'status');

  // 편집은 한 번에 한 줄만 한다. 줄 요소를 들고 있어 새 목표를 저장해도 고치던 문구가 남는다.
  let editing: { index: number; row: HTMLLIElement } | undefined;

  const goalRow = (goal: string, index: number): HTMLLIElement => {
    const edit = el('button', { type: 'button', className: 'goal__edit' }, '편집');
    edit.addEventListener('click', () => startEdit(goal, index));
    return el('li', { className: 'goal' }, el('span', {}, goal), edit);
  };

  // 목표 줄을 지금 문구가 채워진 입력칸과 [저장]으로 바꾼다. (US-2-1/AC-4 · AC-5)
  const startEdit = (goal: string, index: number) => {
    const text = el('input', { type: 'text', value: goal });
    text.setAttribute('aria-label', '목표 수정');
    const form = goalForm(text, 'edit-goal-error', (value) => {
      const result = input.onUpdate(index, value);
      if (result.ok) {
        editing = undefined;
        refresh();
        list.children[index]?.querySelector('button')?.focus();
      }
      return result;
    });
    editing = { index, row: el('li', { className: 'goal-editing' }, form) };
    refresh();
    text.focus();
  };

  const refresh = () => {
    const goals = input.goals();
    list.replaceChildren(...goals.map((goal, i) => (editing?.index === i ? editing.row : goalRow(goal, i))));
    // 목표가 3개면 새 목표를 받지 않고 안내를 보인다. (US-2-1/AC-6)
    const full = goals.length >= MAX_GOALS;
    addForm.hidden = full;
    fullNotice.hidden = !full;
  };
  refresh();

  root.replaceChildren(el('h1', {}, '세션 내역'), summary, heading, list, addForm, fullNotice);
}
