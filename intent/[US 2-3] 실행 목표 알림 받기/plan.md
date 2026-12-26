# plan.md · 실행 목표 알림 받기

**Story**: `[US 2-3] 실행 목표 알림 받기` · **Spec**: [spec.md](./spec.md) · **Intent**: [intent.md](./intent.md)

## 읽은 문서
- [x] `intent/[US 2-3] 실행 목표 알림 받기/intent.md`
- [x] `intent/[US 2-3] 실행 목표 알림 받기/spec.md`
- [x] `intent/[US 2-3] 실행 목표 알림 받기/wireframes/goal-reminder.png`
- [x] `mock-data-dev.md` (US 2-2 · 오늘의 목표, US 2-3 · 알림)
- [x] `tests/fixtures/goals.ts`
- [x] US 2-2 코드: `src/action-plan/store.ts` · `src/pages/home.ts` · `src/router.ts` · `src/main.ts`

## AC와 태스크
| AC | 내용 | 태스크 |
| :-- | :-- | :-- |
| US-2-3/AC-1 | 실행 목표 알림 | T0, T1, T2, T3, T4 |
| US-2-3/AC-2 | 요일과 시간 바꾸기 | T1, T3, T5 |
| US-2-3/AC-3 | 기본 알림 설정 확인 | T1, T3, T5 |
| US-2-3/AC-4 | 알림에서 액션 플랜으로 이동 | T1, T4 |
| US-2-3/AC-5 | 미완료 목표가 없으면 알림 없음 | T1, T3, T4 |
| US-2-3/AC-6 | 고르지 않은 요일에는 알림 없음 | T0, T1, T2, T4 |
| US-2-3/AC-7 | 놓친 알림을 같은 날 한 번 받기 | T0, T1, T2, T3, T4 |
| US-2-3/AC-8 | 이미 지난 시각으로 바꾸면 다음 알림부터 받기 | T1, T3, T4, T5 |
| US-2-3/AC-9 | 보낼 알림이 없는 미리보기 | T1, T3, T5 |
| US-2-3/AC-10 | 기간 안의 목표를 홈에서 보기 | T1, T3 |
| US-2-3/AC-11 | 브라우저 알림 켜기 | T8, T9 |
| US-2-3/AC-12 | 브라우저 알림 권한을 거부함 | T8, T9, T10 |
| US-2-3/AC-13 | 브라우저 알림 받기 | T6, T8, T10 |
| US-2-3/AC-14 | 알림 하나를 탭하면 둘 다 닫기 | T8, T11 |

## 태스크
| 태스크 | 할 일 | 바뀌는 파일 | 확인 방법 | 상태 |
| :-- | :-- | :-- | :-- | :-- |
| T0 | 단위 테스트 작성 (Red) · AC-1 경계 조건으로 `isNotifyDay(settings, now)` · `isNotifyTime(settings, now)` · `isActiveOn(goal, now)`를 테스트한다 · 테스트마다 근거가 된 경계 조건을 주석으로 단다 · 함수는 `false`를 돌려주는 껍데기만 만든다 | `tests/unit/reminder/schedule.test.ts` · `tests/fixtures/goals.ts` · `src/reminder/schedule.ts` | `npm run typecheck` 통과 · `npm test`에서 기대값이 참인 테스트 실패 | 완료(da981c9) |
| T1 | 인수 테스트 작성 (Red) · AC마다 test 하나 · `page.clock.install`로 시계를 두고 알림 시각까지 흐르게 한다 | `tests/e2e/US-2-3.spec.ts` | `npm run check:ac` 통과 · `npx playwright test tests/e2e/US-2-3.spec.ts` 실패 | 완료(5eb1b41) |
| T2 | 세 함수 구현 · 서울 시간의 날짜, 요일, 시각으로 판단한다 | `src/reminder/schedule.ts` | `npm run test:unit` 통과 | 완료(31c995a) |
| T3 | 알림 설정 저장소와 남은 목표 계산 · 설정(`mentoring.reminderSetting`)과 마지막으로 확인한 날짜(`mentoring.reminderCheckedOn`)를 localStorage에 저장한다 · 저장한 설정이 없으면 평일 08:30을 돌려준다 · `Goal`에 `from`과 `due`를 선택 필드로 더하고, 홈 화면의 "오늘의 목표"도 같은 기준으로 나눈다 | `src/reminder/store.ts` · `src/action-plan/today.ts` · `src/action-plan/store.ts` · `src/pages/home.ts` · `src/main.ts` · `tests/unit/reminder/store.test.ts` · `tests/unit/action-plan/today.test.ts` | `npm run test:unit` · `npm run typecheck` · `npx playwright test tests/e2e/US-2-3.spec.ts -g "AC-10"` 통과 | 완료(9cc9874) |
| T4 | 알림 배너 · 앱을 열 때와 열려 있는 동안 주기적으로 확인한다 · 요일, 시각, 남은 목표가 모두 맞고 그날 확인한 적이 없으면 보여 준다 · 탭하면 배너를 닫고 `/home`으로 간다 | `src/reminder/banner.ts` · `src/reminder/schedule.ts` · `tests/unit/reminder/due.test.ts` · `src/main.ts` · `index.html`(스타일) | `npx playwright test tests/e2e/US-2-3.spec.ts -g "AC-1 \|AC-4\|AC-7"` 통과(AC-5와 AC-6은 `/reminders`를 열므로 T5에서 확인한다) | 완료(9a86535) |
| T5 | 알림 설정 화면 · `/reminders` 라우트 · 홈 화면의 [알림 설정] 링크 · 요일 버튼, 시간, 알림 미리보기 · 바꾸면 바로 저장한다 | `src/router.ts` · `tests/unit/router.test.ts` · `src/main.ts` · `src/pages/reminders.ts` · `src/pages/home.ts` · `index.html`(스타일) | `npx playwright test tests/e2e/US-2-3.spec.ts -g "AC-2\|AC-3\|AC-5\|AC-6\|AC-8\|AC-9"` 통과 · `npm test` · `npm run typecheck` · `npm run check:ac` 통과 | 완료(b5ac7ed) |
| T6 | 알림 코드 리팩터링 · 배너의 지금 동작을 테스트로 고정한 뒤 스케줄러(발행)와 배너(구독)로 나눈다 · 커밋을 두 개로 나눈다 | `tests/e2e/US-2-3.spec.ts` · `src/reminder/scheduler.ts` · `src/reminder/banner.ts` · `src/main.ts` | 테스트를 고치지 않고 `npm test` 통과 | 완료(519192c, be83adc) |
| T7 | 브라우저 알림 문서 · AC-11 ~ AC-14와 태스크를 더한다 | `intent.md` · `spec.md` · `plan.md` | 사용자 확인 | 완료(b14af1b) |
| T8 | 인수 테스트 작성 (Red) · `window.Notification`을 가짜로 바꿔 권한 요청, 문구, 탭, 닫힘을 기록한다 | `tests/e2e/US-2-3.spec.ts` | `npm run check:ac` 통과 · 새 테스트 실패 | 완료(6275961) |
| T9 | 권한 켜기 · [브라우저 알림 켜기] 버튼과 상태 문구를 더한다 | `src/reminder/browser-notification.ts` · `src/pages/reminders.ts` · `src/main.ts` · `src/styles/reminder.css` | `npx playwright test tests/e2e/US-2-3.spec.ts -g "AC-11\|AC-12"` 통과 | 완료(242467f) |
| T10 | 브라우저 알림 구독자 · `due`에서 권한과 남은 목표를 확인해 띄우고, `tick`에서 남은 목표가 없거나 날이 바뀌면 닫는다 · 문구는 배너와 함께 쓴다 | `src/reminder/browser-notification.ts` · `src/reminder/banner.ts` · `src/main.ts` | `npx playwright test tests/e2e/US-2-3.spec.ts -g "AC-13"` 통과 | 완료(5840367) |
| T11 | 함께 닫기 · 배너와 브라우저 알림이 각각 `close`를 내놓고, `src/main.ts`가 어느 쪽을 탭해도 둘 다 닫고 `/home`을 연다 | `src/reminder/browser-notification.ts` · `src/reminder/banner.ts` · `src/main.ts` | `npm test` · `npm run typecheck` · `npm run check:ac` 통과 | 완료(e9d24f7) |

## 결정
- 사용자 요청에 따라 단위 테스트를 인수 테스트보다 먼저 쓴다. 그래서 T0이 단위 테스트이고 T1이 인수 테스트다.
- `now`는 `Date`로 받는다. 판단할 때만 `Asia/Seoul`로 바꾸므로 브라우저 시간대가 결과에 영향을 주지 않는다.
- `isNotifyTime`은 시각만 판단한다. 하루에 한 번만 알리는 일은 T3의 마지막으로 확인한 날짜로 처리한다. 알림 시각에 남은 목표가 없었으면 그날은 확인한 것으로 보고 다시 알리지 않는다.
- 요일은 `tests/fixtures/goals.ts`의 `settings`처럼 "월" ~ "일"로 저장한다. `mock-data-dev.md`의 `MON` · `WED` · `FRI`는 인수 테스트에서 "월" · "수" · "금"으로 바꿔 넣는다.
- 알림 시간은 매주 되풀이되는 현지 시각이므로 "08:30" 문자열로 저장한다. 마지막으로 확인한 날짜는 서울 날짜로 저장한다. 설정을 바꾼 시각(`savedAt`)은 UTC로 저장하고, 오늘 알림 시각이 `savedAt`보다 이르면 오늘은 알리지 않는다. 요일을 바꿀 때도 같다.
- `today`로 고른 목표이거나 오늘이 `from`과 `due` 사이인 목표를 오늘의 목표로 본다. 기간 밖의 목표도 홈 화면의 [오늘로]로 옮길 수 있어야 하기 때문이다. AC-1의 목 데이터에는 `today`가 없고, `actionPlan`에는 기간이 없기 때문이다. AC-1 인수 테스트는 목 데이터의 `title`을 `text`로 바꾸고 `today: false`를 넣어 `actionPlan`으로 저장한다.
- AC-1의 배너에는 "멘토링 · 수 21:30"과 "오늘 실천할 멘토링 목표가 3개 남아 있어요!"가 보인다. 3개는 00001, 00002, 00006이다.
- 브라우저 알림은 배너처럼 스케줄러를 구독한다. `src/reminder/scheduler.ts`와 기존 테스트는 고치지 않는다. 두 구독자는 서로 모른다.
- 배너를 먼저 구독시키고, 브라우저 알림을 띄우다 난 오류는 구독자 안에서 처리한다. 오류가 나도 배너와 다음 확인은 계속된다.
- 새로 고치거나 앱을 닫으면 브라우저 알림도 닫는다. 남겨 두면 탭해도 `/home`을 열 수 없기 때문이다.
- 브라우저 알림이 떠 있는 동안 목표를 일부만 완료하면 개수는 그대로 둔다.
- 가려진 탭에서는 브라우저가 타이머를 늦추므로 알림이 1분쯤 늦을 수 있다. 푸시 서버와 서비스 워커는 다루지 않으므로 안드로이드 Chrome에서는 배너만 뜬다.

## 남은 일
- 2026-12-24에 사용자가 AC-1에 경계 조건을 넣는 것으로 spec.md를 승인했다.
- 2026-12-24에 사용자가 열린 질문 4개를 정했다. 결정은 intent.md "정한 것"에 적고 AC-8 ~ AC-10으로 더했다.
- 2026-12-24에 사용자가 plan.md를 확인하고 태스크를 끝까지 진행하라고 했다. T1이 실패하는 것을 확인하면 잠시 멈춘다.
- [NEEDS CLARIFICATION]으로 남은 것은 없다.
- T4 커밋(9a86535)은 배너 영역의 `role="status"` 때문에 US-1-3/AC-3 인수 테스트가 실패한 채로 커밋되었고, b5ac7ed에서 `aria-live`로 고쳤다.
- 2026-12-26에 사용자가 AC-11 ~ AC-14를 승인하고 T6 ~ T11을 확인했다. 지원하지 않는 브라우저의 조건은 plan.md를 확인할 때 AC-12에 더했다.
- 자동 테스트는 가짜 알림으로 확인한다. 실제 OS 알림은 T11 뒤에 사용자가 Chrome에서 확인한다.
