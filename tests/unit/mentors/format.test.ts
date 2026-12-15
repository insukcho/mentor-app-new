import { describe, expect, it } from 'vitest';
import { mentors, CHRIS_UTC } from '../../../src/data/mentors';
import { cardMeta, careerLine, profileMeta, totalCareer } from '../../../src/mentors/format';

const find = (name: string) => mentors.find((m) => m.name === name)!;

describe('cardMeta · 멘토 찾기 카드 문구 (US 1-1)', () => {
  it('경력 · 빅테크 경험 · 국가 · 시차를 잇는다', () => {
    expect(cardMeta(find('Mina'), CHRIS_UTC)).toBe('경력 10년 · 빅테크 경험 · 대한민국 · 시차 3시간');
  });

  it('빅테크 경험이 없으면 "빅테크 경험 없음"이다', () => {
    expect(cardMeta(find('Dae'), CHRIS_UTC)).toBe('경력 6년 · 빅테크 경험 없음 · 브라질 · 시차 12시간');
  });
});

describe('profileMeta · 프로필 머리말 문구', () => {
  it('경력 연수를 빼고 빅테크 경험 · 국가 · 시차를 잇는다', () => {
    expect(profileMeta(find('Mina'), CHRIS_UTC)).toBe('빅테크 경험 · 대한민국 · 시차 3시간');
    expect(profileMeta(find('Jin'), CHRIS_UTC)).toBe('빅테크 경험 · 대한민국 · 시차 4시간');
  });
});

describe('totalCareer · careerLine · 경력 문구', () => {
  it('총 경력은 years로 보인다', () => {
    expect(totalCareer(find('Mina'))).toBe('총 경력 10년');
    expect(totalCareer(find('Dae'))).toBe('총 경력 6년');
  });

  it('회사별 경력은 "회사 · 직무 (N년)"이다', () => {
    expect(find('Mina').career.map(careerLine)).toEqual([
      '빅테크 A사 · 시니어 백엔드 엔지니어 (4년)',
      '핀테크 B사 · 백엔드 엔지니어 (6년)',
    ]);
  });
});
