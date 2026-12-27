import { describe, expect, it } from 'vitest';
import { retroAttachLabel, retroSummary } from '../../../src/questionnaire/retro-summary';

const retro = {
  beforeAfter: '설계 문서를 먼저 쓰고 리뷰를 받으니, 코드 리뷰에서 되돌아오는 일이 줄었어요.',
  satisfaction: 5,
  message: '',
  rate: 80,
  sharedAt: '2026-12-07T10:00:00.000Z',
};

describe('질문지의 회고 불러오기 문구', () => {
  // AC: US-2-4/AC-7 (단위)
  it('저장한 달성률을 보여 준다', () => {
    expect(retroAttachLabel(retro)).toBe('이전 멘토링 액션 플랜 달성률(80%) 및 회고 요약 불러오기');
  });

  it('업무 적용 회고의 앞 20자만 보여 주고 …를 붙인다', () => {
    expect(retroSummary(retro)).toBe('“설계 문서를 먼저 쓰고 리뷰를 받으니…” · 만족도 5점');
  });

  it('20자를 넘지 않으면 …를 붙이지 않는다', () => {
    const text = '가'.repeat(20);
    expect(retroSummary({ ...retro, beforeAfter: text })).toBe(`“${text}” · 만족도 5점`);
  });
});
