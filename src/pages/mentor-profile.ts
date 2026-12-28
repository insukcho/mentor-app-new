import { CHRIS_UTC, type Mentor } from '../data/mentors';
import { el } from '../dom';
import { careerLine, profileMeta, totalCareer } from '../mentors/format';
import { bookingPath, toUrl, type HistoryState } from '../router';

/** 제목(h2)으로 이름이 붙은 영역(region)을 만든다. */
function section(id: string, title: string, ...children: Node[]): HTMLElement {
  const node = el('section', { className: 'profile-section' }, el('h2', { id }, title), ...children);
  node.setAttribute('aria-labelledby', id);
  return node;
}

/** 비었을 때 안내. 와이어프레임 mentor-profile-empty의 점선 모양이다. */
function emptyNote(text: string): HTMLElement {
  return el('p', { className: 'empty-note' }, text);
}

function careerSection(mentor: Mentor): HTMLElement {
  const body =
    mentor.career.length > 0
      ? el('ul', { className: 'career-list' }, ...mentor.career.map((c) => el('li', {}, careerLine(c))))
      : emptyNote('등록된 경력 정보가 없습니다.');
  const node = section('profile-career', '경력', el('p', {}, totalCareer(mentor)), body);
  node.classList.toggle('profile-section--empty', mentor.career.length === 0);
  return node;
}

function specialtiesSection(mentor: Mentor): HTMLElement {
  const body =
    mentor.specialties.length > 0
      ? el('ul', { className: 'tags' }, ...mentor.specialties.map((s) => el('li', {}, s)))
      : emptyNote('등록된 전문 분야 정보가 없습니다.');
  const node = section('profile-specialties', '전문 분야', body);
  node.classList.toggle('profile-section--empty', mentor.specialties.length === 0);
  return node;
}

export function mountMentorProfile(root: HTMLElement, mentor: Mentor): void {
  const back = el('a', { className: 'back', href: toUrl('/mentors') }, '← 멘토 목록');
  // 멘토 찾기에서 왔으면 뒤로 가기와 같게 돌아가 필터와 결과를 되살린다. (US-1-2/AC-4)
  // 주소로 바로 들어왔으면 href대로 /mentors를 연다.
  back.addEventListener('click', (event) => {
    if ((history.state as HistoryState)?.fromSearch) {
      event.preventDefault();
      history.back();
    }
  });

  const header = el(
    'div',
    { className: 'profile-header' },
    // 사진은 intent.md 범위 밖이라 자리 표시만 둔다.
    el('div', { className: 'photo', ariaHidden: 'true' }, '사진'),
    el(
      'div',
      {},
      el('p', { className: 'profile-header__name' }, el('strong', {}, mentor.name), ` · ${mentor.title}`),
      el('p', { className: 'profile-header__meta' }, profileMeta(mentor, CHRIS_UTC)),
    ),
  );

  // US 1-3의 멘토 선택(예약) 화면으로 간다.
  const booking = el('a', { className: 'booking', href: toUrl(bookingPath(mentor.name)) }, '상담 예약하기');

  root.replaceChildren(back, el('h1', {}, '멘토 프로필'), header, careerSection(mentor), specialtiesSection(mentor), booking);
}
