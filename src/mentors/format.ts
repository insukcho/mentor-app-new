import type { Career, Mentor } from '../data/mentors';
import { countryName, timeDiff } from './filter';

// 멘토 찾기 카드와 프로필이 함께 쓰는 문구다.

function bigTechLabel(mentor: Mentor): string {
  return mentor.bigTech ? '빅테크 경험' : '빅테크 경험 없음';
}

/** 프로필 머리말: "빅테크 경험 · 대한민국 · 시차 3시간" */
export function profileMeta(mentor: Mentor, userUtc: number): string {
  return [bigTechLabel(mentor), countryName(mentor.country), `시차 ${timeDiff(mentor, userUtc)}시간`].join(' · ');
}

/** 멘토 찾기 카드: "경력 10년 · 빅테크 경험 · 대한민국 · 시차 3시간" */
export function cardMeta(mentor: Mentor, userUtc: number): string {
  return `경력 ${mentor.years}년 · ${profileMeta(mentor, userUtc)}`;
}

/** "총 경력 10년" */
export function totalCareer(mentor: Mentor): string {
  return `총 경력 ${mentor.years}년`;
}

/** "빅테크 A사 · 시니어 백엔드 엔지니어 (4년)" */
export function careerLine(career: Career): string {
  return `${career.company} · ${career.role} (${career.years}년)`;
}
