# plan.md · 성장 회고 기록·공유하기

**Story**: `[US 2-4] 성장 회고 기록·공유하기` · **Spec**: [spec.md](./spec.md) · **Intent**: [intent.md](./intent.md)

## 읽은 문서
- [x] `intent/[US 2-4] 성장 회고 기록·공유하기/intent.md`
- [x] `intent/[US 2-4] 성장 회고 기록·공유하기/spec.md`
- [x] `intent/[US 2-4] 성장 회고 기록·공유하기/wireframes/growth-retro.png`
- [x] `intent/[US 2-4] 성장 회고 기록·공유하기/wireframes/retro-attach.png`
- [x] `mock-data-dev.md` (US 1-4 · 사전 질문지, US 2-2 · 오늘의 목표, US 2-4 · 성장 회고)
- [x] 기존 코드: `src/main.ts` · `src/router.ts` · `src/action-plan/` · `src/questionnaire/` · `src/data/sessions.ts` · `src/pages/home.ts` · `src/pages/questionnaire.ts`

## AC와 태스크
| AC | 내용 | 태스크 |
| :-- | :-- | :-- |
| US-2-4/AC-1 | 최종 달성률 확인 | T0, T1, T2 |
| US-2-4/AC-2 | 필수 항목을 채워야 공유한다 | T0, T1, T3 |
| US-2-4/AC-3 | 회고 작성과 공유 | T0, T1, T3 |
| US-2-4/AC-4 | 자동 임시 저장 | T0, T1, T3 |
| US-2-4/AC-5 | 공유한 뒤 고쳐 다시 공유 | T0, T1, T3, T5 |
| US-2-4/AC-6 | 기간이 끝나지 않으면 회고를 열지 않음 | T0, T1, T2 |
| US-2-4/AC-7 | 질문지에 회고 불러오기 | T0, T4, T5 |
| US-2-4/AC-8 | 불러올 회고가 없는 예약 | T0, T4, T5 |
| US-2-4/AC-9 | 잠긴 질문지의 불러오기 | T0, T4, T5 |

## 태스크
| 태스크 | 할 일 | 바뀌는 파일 | 확인 방법 | 상태 |
| :-- | :-- | :-- | :-- | :-- |
| T0 | 인수 테스트 작성 (Red) · AC마다 test 하나 · fixture를 localStorage에 넣고 시계를 고정한다 | `tests/e2e/US-2-4.spec.ts` | `npm run check:ac` 통과 · `npx playwright test tests/e2e/US-2-4.spec.ts` 실패 | 완료 (`c16d9a4`) |
| T1 | 회고 로직과 저장소 · 끝난 액션 플랜 읽기, 기간 종료 판단, 최종 달성률, 공유 조건, 임시 저장, 공유 · 달성률 계산은 `progress.ts`에서 함수로 꺼내 함께 쓴다 | `src/retro/ended-plan.ts` · `src/retro/store.ts` · `src/action-plan/progress.ts` · `tests/unit/retro/ended-plan.test.ts` · `tests/unit/retro/store.test.ts` | `npm run test:unit` · `npm run typecheck` 통과 | 완료 (`07468ad`) |
| T2 | 성장 회고 화면 열기 · `/retro` 라우트, 달성률 카드, 홈 화면의 [성장 회고] 링크, `/home`으로 보내기 | `src/router.ts` · `tests/unit/router.test.ts` · `src/main.ts` · `src/pages/retro.ts` · `src/pages/home.ts` · `src/styles/retro.css` · `src/styles/home.css` · `index.html` | `npx playwright test tests/e2e/US-2-4.spec.ts -g "AC-6"` · `npx playwright test tests/e2e/US-2-2.spec.ts` 통과 | 완료 (`7a4a76a`) |
| T3 | 회고 입력 폼 · 업무 적용 회고, 별점, 멘토에게 전하는 말, 임시 저장 시각, 공유 | `src/pages/retro.ts` · `src/main.ts` · `src/styles/retro.css` | `npx playwright test tests/e2e/US-2-4.spec.ts -g "AC-1\|AC-2\|AC-3\|AC-4"` 통과 | 완료 (`846bab0`) |
| T4 | 불러오기 로직 · 질문지에 불러오기 여부를 저장하고, 회차와 회고 요약 문구를 만든다 | `src/questionnaire/store.ts` · `src/questionnaire/retro-summary.ts` · `src/booking/round.ts` · `tests/unit/questionnaire/store.test.ts` · `tests/unit/questionnaire/retro-summary.test.ts` · `tests/unit/booking/round.test.ts` | `npm run test:unit` · `npm run typecheck` 통과 | 완료 (`e45face`) |
| T5 | 질문지 화면의 불러오기 옵션 · 체크박스, 회차, 잠김 처리 | `src/pages/questionnaire.ts` · `src/main.ts` · `src/styles/questionnaire.css` | `npx playwright test tests/e2e/US-2-4.spec.ts tests/e2e/US-1-4.spec.ts` · `npm run typecheck` · `npm run check` 통과 | 완료 (`1d98636`) |

## 결정
- 끝난 액션 플랜은 `mentoring.endedPlan`에 fixture의 `endedPlan` 모양 그대로 둔다. 앱은 읽기만 한다.
- 기간 종료는 `endedAt`과 지금 시각을 UTC로 비교해 판단한다. 정확히 `endedAt`이면 끝난 것으로 본다.
- 회고는 `mentoring.retro`에 하나만 둔다. 멘토 이름과 `endedAt`을 함께 저장해, 다른 액션 플랜의 회고를 잘못 보여 주지 않는다.
- 임시 저장한 내용과 마지막으로 공유한 내용을 따로 저장한다. 질문지는 공유한 내용만 읽으므로, 공유하지 않은 수정이 질문지에 보이지 않는다. (AC-5)
- 달성률은 공유할 때 회고에 함께 저장한다. 질문지는 저장한 달성률을 보여 준다.
- 별점은 라디오 5개("1점" ~ "5점")로 만든다. 키보드와 화면 낭독기로도 고를 수 있다.
- 회고 요약은 업무 적용 회고의 앞 20자를 보여 주고, 20자를 넘으면 "…"를 붙인다. 와이어프레임의 요약 문구가 20자에서 끊긴다.
- 질문지의 불러오기 여부는 선택 필드로 더한다. 이미 저장된 질문지는 꺼진 것으로 읽는다.
- 회차는 `src/data/sessions.ts`의 끝난 세션으로 센다. Mina는 `s-101` 하나가 있으므로 b-201이 2회차다.
- 저장 시각은 `src/questionnaire/timing.ts`의 `savedTimeLabel`을 그대로 쓴다. 새 의존성은 더하지 않는다.
- US 1-4와 US 2-2의 AC와 인수 테스트는 고치지 않는다.

## 남은 일
- 사용자가 2026-12-26에 spec.md와 plan.md를 확인했다. 문서 3개는 `1343192`로 커밋했다.
- 구현은 작업 브랜치 `feat/us-2-4`에서 한다. 사용자의 지시에 따라 push하지 않는다.
- T0 전까지는 `npm run check:ac`가 US 2-4의 AC 9개 때문에 실패한다.
- [NEEDS CLARIFICATION]으로 남은 것은 없다.
