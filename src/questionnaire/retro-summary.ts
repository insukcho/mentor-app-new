// 질문지의 회고 불러오기 옵션 문구. (와이어프레임 retro-attach)
import type { SharedRetro } from '../retro/store';

/** 요약에 보여 주는 업무 적용 회고의 글자 수 (US 2-4 plan.md 결정) */
const SUMMARY_LENGTH = 20;

export function retroAttachLabel(retro: SharedRetro): string {
  return `이전 멘토링 액션 플랜 달성률(${retro.rate}%) 및 회고 요약 불러오기`;
}

/** "“설계 문서를 …” · 만족도 5점". 글자 수는 코드 포인트로 센다. */
export function retroSummary(retro: SharedRetro): string {
  const chars = [...retro.beforeAfter.trim()];
  const head = chars.slice(0, SUMMARY_LENGTH).join('');
  const excerpt = chars.length > SUMMARY_LENGTH ? `${head}…` : head;
  return `“${excerpt}” · 만족도 ${retro.satisfaction}점`;
}
