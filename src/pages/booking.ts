import { CHRIS_UTC, type Mentor } from '../data/mentors';
import { el } from '../dom';
import { commonSlots, slotLabel } from '../booking/slots';
import type { BookingRequest, Mode } from '../booking/store';
import { profileMeta } from '../mentors/format';

export type BookingInput = {
  mentorSlots: string[];
  chrisSlots: string[];
  now: Date;
  /** [예약 요청]을 누르면 부른다. */
  onRequest: (request: BookingRequest) => void;
};

const MODES: { value: Mode; label: string }[] = [
  { value: 'online', label: '온라인' },
  { value: 'offline', label: '대면' },
];

/** 버튼처럼 보이는 라디오. 라벨 안에 라디오를 넣어 이름이 라벨 글자가 된다. */
function choice(name: string, value: string, label: string, disabled = false): HTMLLabelElement {
  return el('label', { className: 'choice' }, el('input', { type: 'radio', name, value, disabled }), label);
}

/** 멘토 카드: 이름 / 직함 · 경력 / 빅테크 경험 · 국가 · 시차 (와이어프레임 session-booking) */
export function mentorSummary(mentor: Mentor): HTMLElement {
  return el(
    'div',
    { className: 'profile-header' },
    // 사진은 US 1-2와 같이 자리 표시만 둔다.
    el('div', { className: 'photo', ariaHidden: 'true' }, '사진'),
    el(
      'div',
      {},
      el('p', { className: 'profile-header__name' }, el('strong', {}, mentor.name)),
      el('p', {}, `${mentor.title} · 경력 ${mentor.years}년`),
      el('p', { className: 'profile-header__meta' }, profileMeta(mentor, CHRIS_UTC)),
    ),
  );
}

export function mountBooking(root: HTMLElement, mentor: Mentor, input: BookingInput): void {
  const slots = commonSlots(input.mentorSlots, input.chrisSlots, input.now);
  const noSlot = slots.length === 0;

  const times = el(
    'fieldset',
    { className: 'choices choices--times' },
    el('legend', {}, '가능한 시간'),
    ...(noSlot
      ? [el('p', { className: 'empty-note' }, '맞는 시간이 없습니다')]
      : slots.map((slot) => choice('time', slot, slotLabel(slot)))),
  );

  // 맞는 시간이 없으면 방식과 [예약 요청]을 모두 끈다. (US-1-3/AC-4)
  const modes = el(
    'fieldset',
    { className: 'choices choices--modes' },
    el('legend', {}, '진행 방식'),
    ...MODES.map((m) => choice('mode', m.value, m.label, noSlot)),
  );

  const submit = el('button', { type: 'submit', className: 'request', disabled: true }, '예약 요청');

  const form = el('form', { className: 'booking-form' }, times, modes, submit);

  const selected = () => {
    const data = new FormData(form);
    return { at: data.get('time') as string | null, mode: data.get('mode') as Mode | null };
  };

  // 시간과 방식에는 기본값이 없다. 둘 다 골라야 [예약 요청]이 켜진다. (US-1-3/AC-2)
  form.addEventListener('change', () => {
    const { at, mode } = selected();
    submit.disabled = !(at && mode);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const { at, mode } = selected();
    if (at && mode) input.onRequest({ mentor: mentor.name, at, mode });
  });

  root.replaceChildren(el('h1', {}, '멘토 선택'), mentorSummary(mentor), form);
}
