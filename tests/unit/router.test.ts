import { describe, expect, it } from 'vitest';
import { bookingCompletePath, bookingPath, matchRoute, profilePath, questionnairePath, toPath, toUrl } from '../../src/router';

describe('matchRoute · 주소를 화면으로 바꾼다', () => {
  it.each(['/mentors', '/mentors/', '/'])('%s는 멘토 찾기다', (path) => {
    expect(matchRoute(path)).toEqual({ name: 'search' });
  });

  it('/mentors/Mina는 Mina의 프로필이다', () => {
    expect(matchRoute('/mentors/Mina')).toEqual({ name: 'profile', mentorName: 'Mina' });
  });

  it('인코딩된 이름을 되돌린다', () => {
    expect(matchRoute('/mentors/Mina%20Kim')).toEqual({ name: 'profile', mentorName: 'Mina Kim' });
  });

  it('/mentors/Mina/booking은 Mina의 멘토 선택(예약) 화면이다', () => {
    expect(matchRoute('/mentors/Mina/booking')).toEqual({ name: 'booking', mentorName: 'Mina' });
  });

  it('/bookings/b-201은 예약 요청 완료 화면이다', () => {
    expect(matchRoute('/bookings/b-201')).toEqual({ name: 'bookingComplete', bookingId: 'b-201' });
  });

  it('/bookings/b-201/questionnaire는 사전 질문지 화면이다', () => {
    expect(matchRoute('/bookings/b-201/questionnaire')).toEqual({ name: 'questionnaire', bookingId: 'b-201' });
  });

  it.each(['/home', '/home/'])('%s는 홈 화면이다', (path) => {
    expect(matchRoute(path)).toEqual({ name: 'home' });
  });

  it.each(['/reminders', '/reminders/'])('%s는 알림 설정 화면이다', (path) => {
    expect(matchRoute(path)).toEqual({ name: 'reminders' });
  });

  it.each(['/retro', '/retro/'])('%s는 성장 회고 화면이다', (path) => {
    expect(matchRoute(path)).toEqual({ name: 'retro' });
  });

  it('/sessions/s-101은 세션 내역 화면이다', () => {
    expect(matchRoute('/sessions/s-101')).toEqual({ name: 'sessionGoals', sessionId: 's-101' });
  });

  it('알 수 없는 경로는 멘토 찾기로 본다', () => {
    expect(matchRoute('/mentors/Mina/extra')).toEqual({ name: 'search' });
  });
});

describe('bookingPath · 예약 주소를 만든다', () => {
  it('프로필 주소 뒤에 /booking을 붙인다', () => {
    expect(bookingPath('Mina')).toBe('/mentors/Mina/booking');
  });
});

describe('bookingCompletePath · 예약 요청 완료 주소를 만든다', () => {
  it('/bookings/ 뒤에 id를 붙인다', () => {
    expect(bookingCompletePath('b-201')).toBe('/bookings/b-201');
  });
});

describe('profilePath · 프로필 주소를 만든다', () => {
  it('이름을 인코딩해 /mentors/ 뒤에 붙인다', () => {
    expect(profilePath('Mina')).toBe('/mentors/Mina');
    expect(profilePath('Mina Kim')).toBe('/mentors/Mina%20Kim');
  });
});

describe('questionnairePath · 사전 질문지 주소를 만든다', () => {
  it('예약 완료 주소 뒤에 /questionnaire를 붙인다', () => {
    expect(questionnairePath('b-201')).toBe('/bookings/b-201/questionnaire');
  });
});

describe('toUrl · 앱 경로를 브라우저 주소로 바꾼다', () => {
  it('앱을 제공하는 하위 경로를 앞에 붙인다', () => {
    expect(toUrl('/mentors/Mina')).toBe('/mentor-app-new/mentors/Mina');
  });
});

describe('toPath · 브라우저 주소를 앱 경로로 바꾼다', () => {
  it.each([
    ['/mentor-app-new/mentors/Mina', '/mentors/Mina'],
    ['/mentor-app-new/', '/'],
    ['/mentor-app-new', '/'],
  ])('%s는 %s다', (pathname, path) => {
    expect(toPath(pathname)).toBe(path);
  });

  it.each(['/mentors/Mina', '/mentor-app-new-2/mentors'])('%s는 앱의 하위 경로 밖이다', (pathname) => {
    expect(toPath(pathname)).toBeUndefined();
  });
});
