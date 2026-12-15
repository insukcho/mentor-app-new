import { describe, expect, it } from 'vitest';
import { matchRoute, profilePath } from '../../src/router';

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

  it('더 깊은 경로는 멘토 찾기로 본다', () => {
    expect(matchRoute('/mentors/Mina/extra')).toEqual({ name: 'search' });
  });
});

describe('profilePath · 프로필 주소를 만든다', () => {
  it('이름을 인코딩해 /mentors/ 뒤에 붙인다', () => {
    expect(profilePath('Mina')).toBe('/mentors/Mina');
    expect(profilePath('Mina Kim')).toBe('/mentors/Mina%20Kim');
  });
});
