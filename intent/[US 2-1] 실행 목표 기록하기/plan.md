# plan.md · 실행 목표 기록하기

**Story**: `[US 2-1] 실행 목표 기록하기` · **Spec**: [spec.md](./spec.md) · **Intent**: [intent.md](./intent.md)

## 읽은 문서
- [x] `intent/[US 2-1] 실행 목표 기록하기/intent.md`
- [x] `intent/[US 2-1] 실행 목표 기록하기/spec.md`
- [x] `intent/[US 2-1] 실행 목표 기록하기/wireframes/session-goals.png`
- [x] `intent/[US 2-1] 실행 목표 기록하기/wireframes/session-goals-empty.png`
- [x] `mock-data-dev.md` (2. US 2-1 · 실행 목표 기록)
- [x] `docs/adr/0001-frontend-stack.md`
- [x] US 1-3 · US 1-4 코드: `src/booking/store.ts` · `src/booking/slots.ts` · `src/questionnaire/store.ts` · `src/router.ts` · `src/main.ts`

## AC와 태스크
| AC | 내용 | 태스크 |
| :-- | :-- | :-- |
| US-2-1/AC-1 | 목표 저장 | T1, T2, T3 |
| US-2-1/AC-2 | 다음 날에도 목표가 남는다 | T2, T3 |
| US-2-1/AC-3 | 빈 목표는 저장하지 않는다 | T2, T3 |
| US-2-1/AC-4 | 목표 편집 | T2, T4 |
| US-2-1/AC-5 | 편집에서 목표를 비우면 저장하지 않는다 | T2, T4 |
| US-2-1/AC-6 | 목표는 3개까지 저장한다 | T2, T5 |

## 태스크
| 태스크 | 할 일 | 바뀌는 파일 | 확인 방법 | 상태 |
| :-- | :-- | :-- | :-- | :-- |
| T0 | 인수 테스트 작성 (Red) · AC마다 test 하나 · `page.clock`으로 시계를 고정한다(AC-1은 2026-11-03 20:00, AC-2는 2026-11-04 09:00 서울) · `addInitScript`로 저장된 목표를 localStorage에 넣는다(키가 없을 때만 넣어 새로 고침에도 지워지지 않게 한다) | `tests/e2e/US-2-1.spec.ts` | `npm run check:ac` 통과 · `npx playwright test tests/e2e/US-2-1.spec.ts` 실패 | 완료(cc5f566) |
| T1 | 세션 데이터 · fixture의 `session`(`s-101`)을 `Session` 타입과 함께 둔다 · `Mode`는 `src/booking/store.ts`의 타입을 다시 쓴다 | `src/data/sessions.ts` | `npm run typecheck` 통과 | 완료(6a0dd47) |
| T2 | 목표 저장소 · localStorage(`mentoring.sessionGoals`)에 세션 id별 문자열 배열로 저장한다 · `add`(빈 문자열 · 공백만 거부, 3개면 거부) · `update`(빈 문자열 거부) · 결과를 `{ ok: true } \| { ok: false, reason: 'empty' \| 'full' }`로 돌려준다 · 저장소를 주입받아 단위 테스트한다 | `src/goals/store.ts` · `tests/unit/goals/store.test.ts` | `npm run test:unit` · `npm run typecheck` 통과 | 완료(841fad6) |
| T3 | 세션 내역 화면 · `/sessions/<id>` 라우트 · 세션 요약 "Mina · 화 19:00 · 온라인 · 종료"(`slotLabel` 재사용) · "실행 목표" 목록과 [편집] · "목표를 입력하세요" 입력칸과 [저장] · 빈 입력이면 빨간 테두리와 "목표를 입력해 주세요" · 저장하면 입력칸을 비운다 | `src/router.ts` · `tests/unit/router.test.ts` · `src/main.ts` · `src/pages/session-goals.ts` · `index.html`(스타일) | `npx playwright test tests/e2e/US-2-1.spec.ts -g "AC-1\|AC-2\|AC-3"` 통과 | 완료(a202cee) |
| T4 | 편집 · [편집]을 누르면 그 줄이 지금 문구가 채워진 입력칸("목표 수정" 라벨)과 [저장]으로 바뀐다 · 비우고 저장하면 "목표를 입력해 주세요"를 보이고 저장하지 않는다 | `src/pages/session-goals.ts` | `npx playwright test tests/e2e/US-2-1.spec.ts -g "AC-4\|AC-5"` 통과 | 완료(5cc951b · bda850d) |
| T5 | 3개 제한 · 목표가 3개면 아래 입력칸과 [저장]을 숨기고 "목표는 3개까지 기록할 수 있어요"를 보인다 | `src/pages/session-goals.ts` | `npx playwright test tests/e2e/US-2-1.spec.ts -g "AC-6"` 통과 · `npm test` · `npm run typecheck` · `npm run check:ac` 전체 통과 | 완료(ba01dd5) |

<!-- 상태: 대기 → 진행 중 → 완료(커밋 해시) -->

## 결정
- 스택은 ADR 0001대로 바꾸지 않는다. 서버가 없으므로 목표는 localStorage에 저장한다. (intent.md 제약)
- 끝난 세션을 만드는 기능은 범위 밖이므로 세션은 `src/data/sessions.ts`의 고정 데이터로 둔다. 목표만 localStorage에 둔다.
- 저장되지 않은 세션 id의 주소는 `/mentors`로 보낸다. US 1-3 · US 1-4의 없는 예약 처리와 같다.
- 공백만 적은 목표도 빈 목표로 본다. 저장할 때 앞뒤 공백을 지운다.
- 목표 순서는 저장한 순서다. 편집해도 순서는 바뀌지 않는다.
- 편집은 한 번에 한 줄만 한다. 편집 중에는 다른 줄의 [편집]을 누르면 앞의 편집을 저장하지 않고 닫는다. 편집 중에 새 목표를 저장하면 고치던 문구는 그대로 둔다.
- 아래 입력칸은 `getByPlaceholder('목표를 입력하세요')`로, 편집 입력칸은 `getByLabel('목표 수정')`으로 찾을 수 있게 한다.
- 세션 요약의 "화 19:00"은 브라우저 시간대와 상관없이 `Asia/Seoul`로 보인다. `slotLabel`을 다시 쓴다.

## 남은 일
- [NEEDS CLARIFICATION]으로 남은 것은 없다.
- 2026-12-22에 사용자가 spec.md(AC-1 ~ AC-6)를 승인했다.
- 2026-12-22에 사용자가 `feat/story-2-1` 브랜치에서 처음부터 새로 구현하기로 정해 T0 ~ T5를 구현했다. 같은 스토리를 먼저 구현한 `feat/us-2-1` 브랜치는 그대로 두었다.
- T4 커밋(5cc951b)은 AC-5 인수 테스트가 실패한 채로 올라갔고, bda850d에서 고쳤다.
- `npm run check:ac`는 이 브랜치에 US 2-2 인수 테스트가 없어 US-2-2 AC 4개 때문에 실패한다. US-2-1 AC 6개는 모두 테스트가 있다.
