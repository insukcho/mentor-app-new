import type { Mentor } from '../data/mentors';

/** 멘토와 크리스의 시차(시간, 절댓값) */
export function timeDiff(mentor: Mentor, userUtc: number): number {
  return Math.abs(mentor.utc - userUtc);
}
