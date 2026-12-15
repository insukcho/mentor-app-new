# plan.md · 멘토 프로필 확인하기

**Story**: `[US 1-2] 멘토 프로필 확인하기` · **Spec**: [spec.md](./spec.md) · **Intent**: [intent.md](./intent.md)

## 읽은 문서
- [x] `intent/[US 1-2] 멘토 프로필 확인하기/intent.md`
- [x] `intent/[US 1-2] 멘토 프로필 확인하기/spec.md`
- [x] `intent/[US 1-2] 멘토 프로필 확인하기/wireframes/mentor-profile.png`
- [x] `intent/[US 1-2] 멘토 프로필 확인하기/wireframes/mentor-profile-empty.png`
- [x] `mock-data-dev.md` (1. 멘토 · 3. AC와 데이터 연결)
- [x] `docs/adr/0001-frontend-stack.md`

## AC와 태스크
| AC | 내용 | 태스크 |
| :-- | :-- | :-- |
| US-1-2/AC-1 | 프로필 확인 | T1, T2 |
| US-1-2/AC-2 | 전문 분야 없음 | T2 |
| US-1-2/AC-3 | 경력 이력 없음 | T2 |
| US-1-2/AC-4 | 목록으로 돌아가기 | T1, T3 |

## 태스크
| 태스크 | 할 일 | 바뀌는 파일 | 확인 방법 | 상태 |
| :-- | :-- | :-- | :-- | :-- |
| T0 | 인수 테스트 작성 (Red) · AC마다 test 하나 | `tests/e2e/US-1-2.spec.ts` | `npm run check:ac` 통과 · `npx playwright test tests/e2e/US-1-2.spec.ts` 실패 | 완료 |
| T1 | 라우터와 카드 링크 · `/mentors`는 멘토 찾기, `/mentors/<이름>`은 프로필 · History API로 화면을 바꾸고 `popstate`로 뒤로 가기를 처리한다 · 멘토 카드를 `<a href="/mentors/<이름>">`로 감싼다 | `src/router.ts` · `src/main.ts` · `src/pages/mentor-search.ts` · `index.html`(카드 링크 스타일) · `tests/unit/router.test.ts` | `npm run test:unit` 통과 · US 1-1 인수 테스트 6개 계속 통과 | 완료 |
| T2 | 프로필 화면 · 머리말(이름 · 직함, 빅테크 경험 · 국가 · 시차) · 경력(총 경력, 회사별 경력) · 전문 분야 태그 · 비었을 때 안내 · 누를 수 없는 [상담 예약하기] · 카드와 프로필이 함께 쓰는 문구는 `format.ts`로 옮긴다 | `src/pages/mentor-profile.ts` · `src/mentors/format.ts` · `src/dom.ts`(요소를 만드는 `el`을 두 화면이 함께 쓴다) · `tests/unit/mentors/format.test.ts` · `src/pages/mentor-search.ts` · `index.html`(스타일) | `npx playwright test tests/e2e/US-1-2.spec.ts -g "AC-1\|AC-2\|AC-3"` 통과 | 완료 |
| T3 | 목록으로 돌아가기 · 필터를 적용하면 적용한 필터를 URL 쿼리(`/mentors?years=10&bigTech=true&country=KR&timezone=3`)에 남긴다 · 멘토 찾기 화면은 쿼리를 읽어 필터와 결과를 되살린다 · [← 멘토 목록]은 목록에서 왔으면 `history.back()`을, 아니면 `/mentors`로 이동한다 | `src/mentors/filter-query.ts` · `tests/unit/mentors/filter-query.test.ts` · `src/pages/mentor-search.ts` · `src/pages/mentor-profile.ts` | `npx playwright test tests/e2e/US-1-2.spec.ts -g "AC-4"` 통과 · `npm test` 전체 통과 | 완료 |

## 결정
- 스택은 ADR 0001대로 바꾸지 않는다. 라우터는 라이브러리 없이 History API로 직접 만든다. Vite 개발 서버는 `/mentors/Mina` 같은 경로에도 `index.html`을 주므로 서버 설정을 바꾸지 않는다.
- 프로필 주소는 멘토 이름으로 정한다(`/mentors/Mina`). 목 데이터에서 이름이 겹치지 않으므로 `mentors.ts`에 `id`를 더하지 않는다.
- 필터를 적용하거나 초기화하면 `history.replaceState`로 쿼리만 바꾼다. 필터를 바꿀 때마다 뒤로 가기 항목이 쌓이지 않는다. 선택지에 없는 쿼리 값은 "전체"로 본다.
- [← 멘토 목록]은 멘토 찾기에서 왔으면 `history.back()`으로 돌아가고, 프로필 주소로 바로 들어왔으면 `/mentors`를 연다.
- 적용한 필터는 URL 쿼리에 둔다. 브라우저 뒤로 가기와 [← 멘토 목록]이 같은 방식으로 필터와 결과를 되살린다. 새로 고침해도 필터가 남는다. "전체"인 필터는 쿼리에 넣지 않는다.
- 프로필 머리말은 와이어프레임대로 경력 연수를 빼고 "빅테크 경험 · 국가 · 시차"만 보인다. 빅테크 경험이 없는 멘토는 US 1-1과 같이 "빅테크 경험 없음"으로 보인다.
- 사진 자리는 이미지 없이 "사진" 자리 표시만 둔다. 사진은 intent.md의 범위 밖이다.
- [상담 예약하기]는 `disabled` 버튼으로 둔다. 인수 테스트는 `toBeDisabled()`로 확인한다.
- 목록에 없는 이름으로 프로필 주소(`/mentors/없는이름`)를 열면 `/mentors`로 보낸다. spec에 없는 경우라 가장 단순하게 정했고, 2026-12-14에 사용자가 확인했다.

## 남은 일
- [NEEDS CLARIFICATION]으로 남은 것은 없다.
- T0~T3를 모두 마쳤다. US 1-2의 AC 4개가 모두 인수 테스트를 통과하고, US 1-1의 AC 6개도 계속 통과한다.
