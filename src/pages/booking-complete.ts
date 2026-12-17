import type { Mentor } from '../data/mentors';
import { el } from '../dom';
import { slotDateLabel } from '../booking/slots';
import type { Booking, Mode } from '../booking/store';
import { mentorSummary } from './booking';

export const MODE_LABELS: Record<Mode, string> = { online: '온라인', offline: '대면' };
const STATUS_LABELS: Record<Booking['status'], string> = { PENDING: '승인 대기', CONFIRMED: '예약 확정' };

/** 예약 요청 완료 화면 (와이어프레임 request-pending) */
export function mountBookingComplete(root: HTMLElement, booking: Booking, mentor: Mentor): void {
  const notice = el(
    'div',
    { className: 'pending' },
    el('p', { className: 'pending__title' }, STATUS_LABELS[booking.status]),
    el('p', {}, '멘토가 요청을 확인하면 알려 드려요.'),
  );
  notice.setAttribute('role', 'status');

  const rows: [string, string][] = [
    ['시간', slotDateLabel(booking.at)],
    ['진행 방식', MODE_LABELS[booking.mode]],
    ['상태', STATUS_LABELS[booking.status]],
  ];
  const details = el(
    'dl',
    { className: 'booking-details' },
    ...rows.map(([term, value]) => el('div', {}, el('dt', {}, term), el('dd', {}, value))),
  );
  details.lastElementChild!.classList.add('booking-details__status');

  // 내 예약 화면은 아직 없다. 만드는 스토리에서 누를 수 있게 한다. (US 1-3 intent.md "정한 것")
  const myBookings = el('button', { type: 'button', className: 'my-bookings', disabled: true }, '내 예약 보기');

  root.replaceChildren(el('h1', {}, '예약 요청 완료'), notice, mentorSummary(mentor), details, myBookings);
}
