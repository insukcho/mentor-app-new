import { el } from '../dom';
import { savedTimeLabel } from '../questionnaire/timing';
import { finalRate, type EndedPlan } from '../retro/ended-plan';
import { canShareRetro, emptyRetroDraft, type Retro, type RetroDraft } from '../retro/store';

const MAX_SCORE = 5;

export type RetroInput = {
  /** 저장해 둔 회고. 없으면 빈 회고로 연다. */
  saved?: Retro;
  /** 입력할 때마다 부른다. 저장한 회고를 돌려준다. */
  onSave: (draft: RetroDraft) => Retro;
  /** [멘토에게 회고 공유하기]를 누르면 부른다. 저장한 회고를 돌려준다. */
  onShare: (draft: RetroDraft) => Retro;
};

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

function field(label: string, control: HTMLTextAreaElement): HTMLLabelElement {
  return el('label', { className: 'retro-field' }, el('span', {}, label), control);
}

/** 별점. 라디오 5개라서 키보드와 화면 낭독기로도 고를 수 있다. */
function ratingField(selected?: number) {
  const score = el('output', { className: 'rating__score' });
  const radios = Array.from({ length: MAX_SCORE }, (_, i) => {
    const radio = el('input', { type: 'radio', name: 'satisfaction', value: String(i + 1), checked: selected === i + 1 });
    radio.setAttribute('aria-label', `${i + 1}점`);
    return radio;
  });
  const stars = radios.map((radio) => {
    const mark = el('span', {}, '★');
    mark.setAttribute('aria-hidden', 'true');
    return el('label', { className: 'star' }, radio, mark);
  });
  const value = (): number | undefined => {
    const checked = radios.find((radio) => radio.checked);
    return checked && Number(checked.value);
  };
  /** 고른 점수까지 별을 칠하고 점수를 적는다. */
  const paint = () => {
    const points = value() ?? 0;
    stars.forEach((star, i) => star.classList.toggle('star--on', i < points));
    score.textContent = points ? `${points}점` : '';
  };
  paint();
  const node = el('fieldset', { className: 'rating' }, el('legend', {}, '만족도'), ...stars, score);
  return { node, value, paint };
}

/** 성장 회고 화면 (와이어프레임 growth-retro) */
export function mountRetro(root: HTMLElement, plan: EndedPlan, input: RetroInput): void {
  const saved = input.saved;
  const draft = saved?.draft ?? emptyRetroDraft();

  const beforeAfter = el('textarea', { rows: 3, value: draft.beforeAfter });
  const message = el('textarea', { rows: 3, value: draft.message });
  const rating = ratingField(draft.satisfaction);

  const autosave = el('p', { className: 'autosave' });
  const shared = el('p', { className: 'shared', hidden: !saved?.shared }, '멘토에게 공유했어요.');
  shared.setAttribute('role', 'status');
  const submit = el('button', { type: 'submit', className: 'request' }, '멘토에게 회고 공유하기');

  const showSaved = (value?: Retro) => {
    autosave.hidden = !value;
    autosave.textContent = value ? `자동 임시 저장됨 · ${savedTimeLabel(value.savedAt)}` : '';
  };
  showSaved(saved);

  const current = (): RetroDraft => ({
    beforeAfter: beforeAfter.value,
    satisfaction: rating.value(),
    message: message.value,
  });

  const form = el(
    'form',
    { className: 'retro-form' },
    field('업무 적용 회고 (Before & After)', beforeAfter),
    rating.node,
    field('멘토에게 전하는 말', message),
    autosave,
    shared,
    submit,
  );

  const refresh = () => {
    rating.paint();
    submit.disabled = !canShareRetro(current());
  };
  refresh();

  // 입력할 때마다 임시 저장한다. (US-2-4/AC-4)
  form.addEventListener('input', () => {
    showSaved(input.onSave(current()));
    refresh();
  });

  // 공유한 뒤에도 고쳐서 다시 공유할 수 있다. (US-2-4/AC-3 · AC-5)
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!canShareRetro(current())) return;
    showSaved(input.onShare(current()));
    shared.hidden = false;
  });

  root.replaceChildren(el('h1', {}, '성장 회고'), rateCard(plan), form);
}
