# plan.md · 상담 시간 확인과 예약

**Story**: `[US 1-3] 상담 시간 확인과 예약` · **Spec**: [spec.md](./spec.md) · **Intent**: [intent.md](./intent.md)

## 읽은 문서
- [x] `intent/[US 1-3] 상담 시간 확인과 예약/intent.md`
- [x] `intent/[US 1-3] 상담 시간 확인과 예약/spec.md`
- [x] `intent/[US 1-3] 상담 시간 확인과 예약/wireframes/session-booking.png`
- [x] `intent/[US 1-3] 상담 시간 확인과 예약/wireframes/request-pending.png`
- [x] `intent/[US 1-3] 상담 시간 확인과 예약/wireframes/no-common-time.png`
- [x] `mock-data-dev.md` (2. US 1-3 · 가능한 시간)
- [x] `docs/adr/0001-frontend-stack.md`

## AC와 태스크
| AC | 내용 | 태스크 |
| :-- | :-- | :-- |
| US-1-3/AC-1 | 서로 가능한 시간 | T1, T3 |
| US-1-3/AC-2 | 시간과 방식을 모두 골라야 요청한다 | T3 |
| US-1-3/AC-3 | 예약 요청 | T2, T4 |
| US-1-3/AC-4 | 맞는 시간 없음 | T1, T3 |
| US-1-3/AC-5 | 지난 시간 숨김 | T1, T3 |
| US-1-3/AC-6 | 가능한 시간이 없는 멘토 | T5 |

## 태스크
| 태스크 | 할 일 | 바뀌는 파일 | 확인 방법 | 상태 |
| :-- | :-- | :-- | :-- | :-- |
| T0 | 인수 테스트 작성 (Red) · AC마다 test 하나 · `page.clock`으로 fixture의 `now`를 고정한다 · US 1-2 AC-1 테스트는 [상담 예약하기]를 누를 수 있는 링크로 확인한다 | `tests/e2e/US-1-3.spec.ts` · `tests/e2e/US-1-2.spec.ts` | `npm run check:ac` 통과 · `npx playwright test tests/e2e/US-1-3.spec.ts` 실패 | 완료 |
| T1 | 가능한 시간 데이터와 계산 · fixture를 옮긴다 · 서로 가능한 시간은 UTC 시각이 같은 것만 남긴다 · 지금 시각 이후만 남긴다 · 서울 시간으로 "화 19:00", "화 12/8 19:00"을 만든다 | `src/data/availability.ts` · `src/booking/slots.ts` · `tests/unit/booking/slots.test.ts` | `npm run test:unit` 통과 | 완료 |
| T2 | 예약 요청 저장 · localStorage에 `{ id, mentor, at, mode, status: 'PENDING' }`을 저장하고 id로 읽는다 · 저장소를 주입받아 단위 테스트한다 | `src/booking/store.ts` · `tests/unit/booking/store.test.ts` | `npm run test:unit` 통과 | 완료 |
| T3 | 멘토 선택 화면 · `/mentors/<이름>/booking` · 프로필의 [상담 예약하기]를 링크로 바꾼다 · 시간과 방식은 라디오 버튼이다 · 둘 다 골라야 [예약 요청]이 켜진다 · 맞는 시간이 없으면 안내와 함께 모두 끈다 | `src/router.ts` · `tests/unit/router.test.ts` · `src/main.ts` · `src/pages/booking.ts` · `src/pages/mentor-profile.ts` · `index.html`(스타일) | `npx playwright test tests/e2e/US-1-3.spec.ts -g "AC-1\|AC-2\|AC-4\|AC-5"` 통과 · US 1-2 인수 테스트 통과 | 완료 |
| T4 | 예약 요청 완료 화면 · [예약 요청]을 누르면 저장하고 `/bookings/<id>`로 간다 · 승인 대기 안내, 멘토 카드, 시간 · 진행 방식 · 상태, 누를 수 없는 [내 예약 보기] | `src/pages/booking.ts` · `src/pages/booking-complete.ts` · `src/router.ts` · `tests/unit/router.test.ts` · `src/main.ts` · `index.html`(스타일) | `npx playwright test tests/e2e/US-1-3.spec.ts -g "AC-3"` 통과 · `npm test` 전체 통과 | 완료 |
| T5 | 멘토의 가능한 시간 조회를 함수로 옮긴다 · AC-6 인수 테스트를 추가한다(이미 있는 동작이라 처음부터 통과한다) · `main.ts`의 `?? []`를 `mentorSlotsOf(name)`으로 바꾼다 · 단위 테스트도 `mentorSlotsOf`를 써서 타입 에러 4건을 없앤다 · Hana의 가능한 시간이 비어 있지 않은지도 확인한다 · 타입 검사에 `tests`를 넣는다 | `src/data/availability.ts` · `src/main.ts` · `tests/unit/booking/slots.test.ts` · `tests/e2e/US-1-3.spec.ts` · `tsconfig.json` | `npm run check:ac` 통과 · `npm run typecheck` 통과 · `npm test` 전체 통과 | 완료 (테스트 `4ae085d`) |

## 결정
- 스택은 ADR 0001대로 바꾸지 않는다. 서버가 없으므로 예약 요청은 localStorage에 저장한다. (intent.md "정한 것")
- 가능한 시간은 fixture대로 Mina와 Hana만 있다. 가능한 시간 데이터가 없는 멘토는 "맞는 시간이 없습니다"로 보인다. 이 규칙은 `src/data/availability.ts`의 `mentorSlotsOf`에 두고, 앱과 단위 테스트가 함께 쓴다. (AC-6, T5)
- 크리스의 가능한 시간은 fixture의 `chris`를 쓴다. `availability.chris`와 `availabilityNoMatch.chris`는 값이 같으므로 하나로 둔다.
- 지금 시각과 같거나 이른 시간은 지난 시간으로 본다. 지금 시각보다 늦은 시간만 보인다.
- 시각은 브라우저 시간대와 상관없이 `Asia/Seoul`로 보인다. 요일과 날짜는 `Intl.DateTimeFormat`으로 만든다.
- 예약 id는 fixture(`b-201`)에 맞춰 `b-201`부터 차례로 붙인다.
- 시간과 진행 방식은 버튼처럼 보이는 라디오다. 라벨 안에 라디오를 넣어, 인수 테스트가 `getByRole('radio', { name: '화 19:00' })`로 찾는다.
- 멘토 선택 화면 제목은 와이어프레임대로 "멘토 선택"이다. 멘토 카드는 "직함 · 경력 N년"과 "빅테크 경험 · 국가 · 시차"를 두 줄로 보인다.
- 같은 멘토에게 다시 요청하는 경우는 spec에 없어 막지 않는다.
- 목록에 없는 멘토의 예약 주소나 저장되지 않은 예약 주소는 `/mentors`로 보낸다. US 1-2의 없는 이름 처리와 같다.

## 남은 일
- [NEEDS CLARIFICATION]으로 남은 것은 없다.
- 2026-12-14에 사용자가 spec.md와 이 계획을 승인했다.
- T0~T4를 모두 마쳤다. US 1-3의 AC 5개가 모두 인수 테스트를 통과하고, US 1-1 · US 1-2의 AC 10개도 계속 통과한다.
- AC-6은 이미 있는 화면 동작을 spec.md에 적은 것이다. T5는 화면 동작을 바꾸지 않는다.
- 2026-12-24에 사용자가 AC-6과 T5를 승인했다. T5를 마쳤고, 단위 테스트 113개와 인수 테스트 32개가 모두 통과한다.
