# plan.md · 오늘의 목표 확인·완료하기

**Story**: `[US 2-2] 오늘의 목표 확인·완료하기` · **Spec**: [spec.md](./spec.md) · **Intent**: [intent.md](./intent.md)

## 읽은 문서
- [x] `intent/[US 2-2] 오늘의 목표 확인·완료하기/intent.md`
- [x] `intent/[US 2-2] 오늘의 목표 확인·완료하기/spec.md`
- [x] `intent/[US 2-2] 오늘의 목표 확인·완료하기/wireframes/today-goals.png`
- [x] `intent/[US 2-2] 오늘의 목표 확인·완료하기/wireframes/today-goals-ch01.png`
- [x] `mock-data-dev.md` (2. US 2-2 · 오늘의 목표)
- [x] `docs/adr/0001-frontend-stack.md`
- [x] US 1-3 · US 1-4 코드: `src/booking/store.ts` · `src/questionnaire/store.ts` · `src/router.ts` · `src/main.ts` · `index.html` · `tests/unit/router.test.ts` · `tests/e2e/US-1-4.spec.ts`

## AC와 태스크
| AC | 내용 | 태스크 |
| :-- | :-- | :-- |
| US-2-2/AC-1 | 오늘의 목표 확인 | T1, T2 |
| US-2-2/AC-2 | 완료 표시 | T1, T3 |
| US-2-2/AC-3 | 완료 취소 | T1, T3 |
| US-2-2/AC-4 | 다른 목표를 오늘로 옮기기 | T1, T4 |

## 태스크
| 태스크 | 할 일 | 바뀌는 파일 | 확인 방법 | 상태 |
| :-- | :-- | :-- | :-- | :-- |
| T0 | 인수 테스트 작성 (Red) · AC마다 test 하나 · `page.clock`으로 2026-12-07 08:00(서울)을 고정한다 · 화면 크기를 스마트폰(390×844)으로 둔다 · `addInitScript`로 `actionPlan`을 localStorage에 넣는다(키가 없을 때만 넣어 새로 고침에도 지워지지 않게 한다) | `tests/e2e/US-2-2.spec.ts` | `npm run check:ac` 결과에 US-2-2 AC가 빠지지 않음(US 2-1 테스트가 없으면 US-2-1 AC 때문에 실패한다) · `npx playwright test tests/e2e/US-2-2.spec.ts` 실패 | 완료(cdc89a9) |
| T1 | 액션 플랜 저장소와 달성률 · localStorage(`mentoring.actionPlan`)에 `{ mentor, goals: [{ id, text, done, today }] }`로 저장한다 · `toggleDone(id)` · `moveToToday(id)` · `progress(plan)`은 `{ done, total, percent }`를 돌려주고 `percent`는 반올림한 정수다 · 저장소를 주입받아 단위 테스트한다 | `src/action-plan/store.ts` · `src/action-plan/progress.ts` · `tests/unit/action-plan/store.test.ts` · `tests/unit/action-plan/progress.test.ts` | `npm run test:unit` · `npm run typecheck` 통과 | 완료(c82fcdb) |
| T2 | 홈 화면 · `/home` 라우트 · "멘토링 액션 플랜 · Mina" · 진행 막대 · "25%" · "4개 중 1개 완료 · 탭하면 바로 갱신" · "오늘의 목표"(`today`)와 "다른 목표"(나머지)로 나눈다 · 오늘의 목표 줄에 "오늘"을 보인다 · 완료하지 않은 다른 목표에만 [오늘로]를 보인다 · 완료한 목표는 취소선으로 보인다 · 스마트폰 폭에서 줄이 넘치지 않게 스타일을 더한다 | `src/router.ts` · `tests/unit/router.test.ts` · `src/main.ts` · `src/pages/home.ts` · `index.html`(스타일) | `npx playwright test tests/e2e/US-2-2.spec.ts -g "AC-1"` 통과 | 완료(8a049f9) |
| T3 | 완료 표시와 취소 · 체크박스를 탭하면 `toggleDone`으로 저장하고 체크 · 취소선 · 달성률을 바로 다시 그린다 | `src/pages/home.ts` | `npx playwright test tests/e2e/US-2-2.spec.ts -g "AC-2\|AC-3"` 통과 | 완료(ca341c3) |
| T4 | 오늘로 옮기기 · [오늘로]를 탭하면 `moveToToday`로 저장하고 그 목표를 "오늘의 목표" 아래로 옮긴다 · 이미 있던 오늘의 목표는 그대로 둔다 | `src/pages/home.ts` | `npx playwright test tests/e2e/US-2-2.spec.ts -g "AC-4"` 통과 · `npx playwright test tests/e2e/US-2-2.spec.ts` · `npm run test:unit` · `npm run typecheck` 통과 | 완료(8b8adf6) |

## 결정
- 스택은 ADR 0001대로 바꾸지 않는다. 서버가 없으므로 액션 플랜은 localStorage에 저장한다. (intent.md "정한 것")
- 액션 플랜을 만드는 기능은 범위 밖이므로 `actionPlan`은 인수 테스트가 localStorage에 직접 넣는다. 앱에는 액션 플랜을 만드는 기능을 만들지 않는다. US 1-4의 확정 예약과 같은 방식이다.
- 저장된 액션 플랜이 없으면 `/home`은 `/mentors`로 보낸다. US 1-3 · US 1-4의 없는 예약 처리와 같다.
- `/`는 지금처럼 멘토 찾기로 둔다. `tests/unit/router.test.ts`의 `/` 테스트는 바꾸지 않는다. (intent.md "정한 것")
- 목표 순서는 `actionPlan`에 적힌 순서다. 오늘로 옮긴 목표도 "오늘의 목표" 안에서 이 순서를 따른다.
- 체크박스는 네이티브 `<input type="checkbox">`에 목표 문구를 라벨로 단다. 인수 테스트는 `getByRole('checkbox', { name: '사내 코드 리뷰 리드 참여' })`로 찾는다.
- "오늘의 목표"와 "다른 목표"는 제목으로 이름을 붙인 영역(`<section aria-labelledby>`)으로 둔다. 인수 테스트는 `getByRole('region', { name: '오늘의 목표' })` 안에서 목표를 찾는다.
- 취소선은 `text-decoration: line-through`로 보이고, 인수 테스트는 `toHaveCSS('text-decoration-line', 'line-through')`로 확인한다.
- 진행 막대는 `<progress>`로 두고 "25%" 문구를 함께 보인다.
- 완료한 오늘의 목표도 "오늘의 목표" 아래에 남는다. 와이어프레임에서 완료한 "사내 코드 리뷰 리드 참여"가 "오늘의 목표" 아래에 있다.
- 오늘의 목표 줄의 "오늘"은 버튼이 아닌 표시다. 오늘의 목표를 되돌리는 기능은 범위 밖이다.
- 폭 480px 이하에서는 `main`의 바깥 여백과 테두리를 없애고 안쪽 여백을 16px로 줄인다. 이 스타일은 홈 화면뿐 아니라 모든 화면에 적용된다.
- US 2-1도 `.goal` 클래스를 쓰므로 홈 화면의 목표 줄은 `.plan-goal` 클래스를 쓴다.

## 남은 일
- [NEEDS CLARIFICATION]으로 남은 것은 없다.
- 2026-12-22에 사용자가 spec.md(AC-1 ~ AC-4)를 승인했다.
- 2026-12-22에 사용자가 이 plan.md로 개발을 시작하라고 했다. `feat/us-2-2` 브랜치에 먼저 만든 구현이 있지만, 사용자 결정으로 `feat/story-2-2` 브랜치에서 처음부터 새로 구현한다.
- US 2-1이 PR #4로 `main`에 먼저 합쳐졌다. `feat/story-2-2`에 `main`을 merge해 충돌을 풀었다.
