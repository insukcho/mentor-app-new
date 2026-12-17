# plan.md · 사전 질문지 작성·공유하기

**Story**: `[US 1-4] 사전 질문지 작성·공유하기` · **Spec**: [spec.md](./spec.md) · **Intent**: [intent.md](./intent.md)

## 읽은 문서
- [x] `intent/[US 1-4] 사전 질문지 작성·공유하기/intent.md`
- [x] `intent/[US 1-4] 사전 질문지 작성·공유하기/spec.md`
- [x] `intent/[US 1-4] 사전 질문지 작성·공유하기/wireframes/questionnaire.png`
- [x] `intent/[US 1-4] 사전 질문지 작성·공유하기/wireframes/questionnaire-locked.png`
- [x] `mock-data-dev.md` (2. US 1-4 · 사전 질문지)
- [x] `docs/adr/0001-frontend-stack.md`
- [x] US 1-3 코드: `src/booking/store.ts` · `src/booking/slots.ts` · `src/router.ts` · `src/pages/booking-complete.ts`

## 단계
사용자 요청(2026-12-15)으로 두 단계로 나눈다. 단계마다 끝나면 확인을 받고 다음 단계로 넘어간다.
- **1단계 · 작성과 공유**: AC-1 ~ AC-4. T0 ~ T4.
- **2단계 · 잠김**: AC-5 · AC-6. T5 · T6.

## AC와 태스크
| AC | 내용 | 단계 | 태스크 |
| :-- | :-- | :-- | :-- |
| US-1-4/AC-1 | 질문지 작성과 공유 | 1 | T1, T2, T3 |
| US-1-4/AC-2 | 필수 항목을 모두 적어야 공유한다 | 1 | T3 |
| US-1-4/AC-3 | 자동 임시 저장 | 1 | T1, T2, T4 |
| US-1-4/AC-4 | 공유한 뒤 고쳐 다시 공유 | 1 | T1, T3 |
| US-1-4/AC-5 | 세션 2시간 전 잠김 | 2 | T5, T6 |
| US-1-4/AC-6 | 정확히 2시간 전도 잠김 | 2 | T5, T6 |

## 태스크

### 1단계 · 작성과 공유
| 태스크 | 할 일 | 바뀌는 파일 | 확인 방법 | 상태 |
| :-- | :-- | :-- | :-- | :-- |
| T0 | 인수 테스트 작성 (Red) · AC마다 test 하나 · `page.clock`으로 fixture의 `now`를 고정한다 · `addInitScript`로 확정 예약 `b-201`을 localStorage에 넣는다(키가 없을 때만 넣어 새로 고침에도 지워지지 않게 한다) · AC-5 · AC-6은 `test.fixme`로 둔다 | `tests/e2e/US-1-4.spec.ts` | `npm run check:ac` 통과 · `npx playwright test tests/e2e/US-1-4.spec.ts` 실패(AC-1 ~ AC-4) | 완료(커밋 전) |
| T1 | 확정 예약과 질문지 저장소 · `BookingStatus`에 `'CONFIRMED'`를 더한다 · 질문지를 localStorage(`mentoring.questionnaires`)에 예약 id별 `{ role, concern, questions: [3칸], savedAt, sharedAt? }`로 저장한다 · `save`(임시 저장)와 `share`(공유)를 나눈다 · 저장소를 주입받아 단위 테스트한다 | `src/booking/store.ts` · `src/pages/booking-complete.ts` · `src/questionnaire/store.ts` · `tests/unit/questionnaire/store.test.ts` | `npm run test:unit` · `npm run typecheck` 통과 | 완료(커밋 전) |
| T2 | 시각 표기 · "세션까지 24시간" · "세션까지 1시간 30분"(분이 0이면 빼고, 시간이 0이면 분만 보인다) · 저장 시각 "오후 7:00"을 `Asia/Seoul`로 만든다 | `src/questionnaire/timing.ts` · `tests/unit/questionnaire/timing.test.ts` | `npm run test:unit` 통과 | 완료(커밋 전) |
| T3 | 질문지 화면 · `/bookings/<id>/questionnaire` 라우트 · 예약 요약, 입력칸(① ② · 질문 1 ~ 3), [멘토에게 공유하기] · ①②와 질문 1개 이상이 있어야 버튼이 켜진다 · 누르면 공유하고 "멘토에게 공유했어요."를 보인다 · 다시 고쳐 공유할 수 있다 | `src/router.ts` · `tests/unit/router.test.ts` · `src/main.ts` · `src/pages/questionnaire.ts` · `index.html`(스타일) | `npx playwright test tests/e2e/US-1-4.spec.ts -g "AC-1\|AC-2\|AC-4"` 통과 | 완료(커밋 전) |
| T4 | 자동 임시 저장 · 입력할 때마다 저장하고 "자동 임시 저장됨 · 오후 7:00"을 보인다 · 다시 열면 저장한 내용을 채운다 | `src/pages/questionnaire.ts` | `npx playwright test tests/e2e/US-1-4.spec.ts -g "AC-3"` 통과 · `npm test` 전체 통과(AC-5 · AC-6은 fixme) | 완료(커밋 전) |

### 2단계 · 잠김
| 태스크 | 할 일 | 바뀌는 파일 | 확인 방법 | 상태 |
| :-- | :-- | :-- | :-- | :-- |
| T5 | 잠김 판단 · 지금 시각이 세션 2시간 전과 같거나 늦으면 잠긴다 · AC-5 · AC-6의 `test.fixme`를 풀어 Red를 확인한다 | `src/questionnaire/timing.ts` · `tests/unit/questionnaire/timing.test.ts` · `tests/e2e/US-1-4.spec.ts` | `npm run test:unit` 통과 · `npx playwright test tests/e2e/US-1-4.spec.ts -g "AC-5\|AC-6"` 실패 | 완료(커밋 전) |
| T6 | 잠긴 화면 · 수정 제한 안내를 보인다 · 입력칸을 고칠 수 없게 한다 · [멘토에게 공유하기] 대신 누를 수 없는 [읽기 전용]을 보인다 · 임시 저장 문구는 보이지 않는다 | `src/pages/questionnaire.ts` · `index.html`(스타일) | `npx playwright test tests/e2e/US-1-4.spec.ts -g "AC-5\|AC-6"` 통과 · `npm test` 전체 통과 | 완료(커밋 전) |

<!-- 상태: 대기 → 진행 중 → 완료(커밋 해시) -->

## 결정
- 스택은 ADR 0001대로 바꾸지 않는다. 서버가 없으므로 질문지는 localStorage에 저장한다. (intent.md "정한 것")
- 멘토 승인은 범위 밖이므로 확정 예약은 인수 테스트가 localStorage에 직접 넣는다. 앱에는 예약을 확정하는 기능을 만들지 않는다.
- 예약 요청 완료 화면의 상태 표기에 `CONFIRMED`를 "예약 확정"으로 더한다. 타입을 맞추려는 변경이고, US 1-3 화면 동작은 바뀌지 않는다.
- 질문지 화면은 예약 상태를 따지지 않는다. spec에 승인 대기 예약을 막는 조건이 없다.
- 저장되지 않은 예약 id의 질문지 주소는 `/mentors`로 보낸다. US 1-3의 없는 예약 처리와 같다.
- 입력칸은 `getByLabel`로 찾을 수 있게 "현재 직무 · 기술 스택", "가장 해결하고 싶은 커리어 고민", "질문 1" ~ "질문 3"을 라벨로 단다. 질문 3의 placeholder는 와이어프레임대로 "(선택)"이다.
- 공유 여부는 `sharedAt`으로 판단한다. 공유한 뒤 고치기만 하고 다시 공유하지 않아도 "멘토에게 공유했어요."는 그대로 보인다.
- 남은 시간은 분 단위로 내림한다. 세션 시각이 지났으면 "세션까지 0분"으로 보이고 잠긴다.
- 예약 요약의 "화 19:00"과 저장 시각은 브라우저 시간대와 상관없이 `Asia/Seoul`로 보인다. 요약은 US 1-3의 `slotLabel`을 다시 쓴다.

## 남은 일
- [NEEDS CLARIFICATION]으로 남은 것은 없다.
- 2026-12-15에 사용자가 spec.md를 승인하고 plan.md를 두 단계로 나누라고 했다.
- 1단계(T0 ~ T4)와 2단계(T5 · T6)를 구현했다. 사용자 요청으로 검증은 실행하지 않았다.
