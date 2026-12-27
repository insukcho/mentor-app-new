import type { Mentor } from '../data/mentors';
import { el } from '../dom';
import { slotLabel } from '../booking/slots';
import type { Booking } from '../booking/store';
import { retroAttachLabel, retroSummary } from '../questionnaire/retro-summary';
import { canShare, emptyDraft, QUESTION_COUNT, type Questionnaire, type QuestionnaireDraft } from '../questionnaire/store';
import { isLocked, remainingLabel, savedTimeLabel } from '../questionnaire/timing';
import type { SharedRetro } from '../retro/store';
import { MODE_LABELS } from './booking-complete';

export type QuestionnaireInput = {
  /** 저장해 둔 질문지. 없으면 빈 질문지로 연다. */
  saved?: Questionnaire;
  now: Date;
  /** 예약한 멘토에게 공유한 회고와 이번 회차. 공유한 회고가 없으면 없고, 불러오기 옵션과 회차를 숨긴다. (US-2-4/AC-7 · AC-8) */
  previous?: { retro: SharedRetro; round: number };
  /** 입력할 때마다 부른다. 저장한 질문지를 돌려준다. */
  onSave: (draft: QuestionnaireDraft) => Questionnaire;
  /** [멘토에게 공유하기]를 누르면 부른다. 저장한 질문지를 돌려준다. */
  onShare: (draft: QuestionnaireDraft) => Questionnaire;
};

function field(label: string, control: HTMLTextAreaElement | HTMLInputElement): HTMLLabelElement {
  return el('label', { className: 'field' }, el('span', {}, label), control);
}

/** 회고 불러오기 체크박스 (와이어프레임 retro-attach). 이름은 제목이고 요약은 설명이다. */
function retroOption(retro: SharedRetro, checked: boolean) {
  const checkbox = el('input', { type: 'checkbox', checked });
  const title = el('strong', { id: 'retro-attach-title' }, retroAttachLabel(retro));
  const summary = el('span', { id: 'retro-attach-summary' }, retroSummary(retro));
  checkbox.setAttribute('aria-labelledby', title.id);
  checkbox.setAttribute('aria-describedby', summary.id);
  const node = el('label', { className: 'retro-attach' }, checkbox, el('span', { className: 'retro-attach__text' }, title, summary));
  return { node, checkbox };
}

/** 사전 질문지 화면 (와이어프레임 questionnaire) */
export function mountQuestionnaire(root: HTMLElement, booking: Booking, mentor: Mentor, input: QuestionnaireInput): void {
  const saved = input.saved;
  const locked = isLocked(booking.at, input.now);
  const draft = saved ?? { ...emptyDraft(), savedAt: '' };

  const previous = input.previous;
  const summary = el(
    'p',
    { className: 'questionnaire-summary' },
    [
      mentor.name,
      ...(previous ? [`${previous.round}회차 세션`] : []),
      slotLabel(booking.at),
      MODE_LABELS[booking.mode],
      remainingLabel(booking.at, input.now),
    ].join(' · '),
  );
  const attach = previous && retroOption(previous.retro, Boolean(draft.attachRetro));

  const role = el('input', { type: 'text', value: draft.role });
  const concern = el('textarea', { rows: 3, value: draft.concern });
  const questions = Array.from({ length: QUESTION_COUNT }, (_, i) =>
    el('input', { type: 'text', value: draft.questions[i] ?? '', placeholder: i === QUESTION_COUNT - 1 ? '(선택)' : '' }),
  );

  const autosave = el('p', { className: 'autosave' });
  const shared = el('p', { className: 'shared', hidden: !saved?.sharedAt }, '멘토에게 공유했어요.');
  shared.setAttribute('role', 'status');
  const submit = el('button', { type: 'submit', className: 'request' }, '멘토에게 공유하기');

  const showSaved = (value?: Questionnaire) => {
    autosave.hidden = !value?.savedAt;
    autosave.textContent = value?.savedAt ? `자동 임시 저장됨 · ${savedTimeLabel(value.savedAt)}` : '';
  };
  showSaved(locked ? undefined : saved);

  const current = (): QuestionnaireDraft => ({
    role: role.value,
    concern: concern.value,
    questions: questions.map((q) => q.value),
    attachRetro: attach?.checkbox.checked,
  });

  const form = el(
    'form',
    { className: 'questionnaire-form' },
    ...(attach ? [attach.node] : []),
    field('현재 직무 · 기술 스택', role),
    field('가장 해결하고 싶은 커리어 고민', concern),
    el(
      'fieldset',
      { className: 'questions' },
      el('legend', {}, '멘토에게 묻고 싶은 핵심 질문 (최대 3개)'),
      ...questions.map((q, i) => field(`질문 ${i + 1}`, q)),
    ),
    autosave,
    shared,
    submit,
  );

  const refresh = () => {
    submit.disabled = !canShare(current());
  };
  refresh();

  // 세션 2시간 전부터는 고칠 수 없다. 입력칸을 잠그고 [읽기 전용]만 보인다. (US-1-4/AC-5 · AC-6)
  if (locked) {
    for (const control of [role, concern, ...questions]) control.disabled = true;
    if (attach) attach.checkbox.disabled = true;
    submit.textContent = '읽기 전용';
    submit.disabled = true;
    const notice = el('p', { className: 'lock-notice' }, '원활한 상담 준비를 위해 세션 2시간 전부터는 질문지 수정이 제한됩니다.');
    root.replaceChildren(el('h1', {}, '사전 질문지'), summary, notice, form);
    return;
  }

  // 입력할 때마다 임시 저장한다. (US-1-4/AC-3)
  form.addEventListener('input', () => {
    showSaved(input.onSave(current()));
    refresh();
  });

  // 공유하면 멘토에게 공유했다고 알린다. 고쳐서 다시 공유할 수 있다. (US-1-4/AC-1 · AC-4)
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!canShare(current())) return;
    showSaved(input.onShare(current()));
    shared.hidden = false;
  });

  root.replaceChildren(el('h1', {}, '사전 질문지'), summary, form);
}
