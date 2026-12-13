# plan.md · 조건으로 멘토 찾기

**Story**: `[US 1-1] 조건으로 멘토 찾기` · **Spec**: [spec.md](./spec.md) · **Intent**: [intent.md](./intent.md)

## 읽은 문서
- [x] `intent/[US 1-1] 조건으로 멘토 찾기/intent.md`
- [x] `intent/[US 1-1] 조건으로 멘토 찾기/spec.md`
- [x] `intent/[US 1-1] 조건으로 멘토 찾기/wireframes/mentor-search.png`
- [x] `intent/[US 1-1] 조건으로 멘토 찾기/wireframes/mentor-search-empty.png`
- [x] `mock-data-dev.md` (1. 멘토)

## AC와 태스크
| AC | 내용 | 태스크 |
| :-- | :-- | :-- |
| US-1-1/AC-1 | 조건으로 찾기 | T1, T2, T3 |
| US-1-1/AC-2 | 시차 경계 | T2 |
| US-1-1/AC-3 | 결과 없음 | T4 |
| US-1-1/AC-4 | 필터 선택지 | T2, T3 |
| US-1-1/AC-5 | 초기값 "전체" | T2, T3 |
| US-1-1/AC-6 | 필터 초기화 | T4 |

## 태스크
| 태스크 | 할 일 | 바뀌는 파일 | 확인 방법 | 상태 |
| :-- | :-- | :-- | :-- | :-- |
| T0 | 인수 테스트 작성 (Red) · AC마다 test 하나 · `check:ac` 스크립트 | `tests/e2e/US-1-1.spec.ts` · `scripts/check-ac.mjs` · `package.json` · `playwright.config.ts` | `npm run check:ac` 통과 · `npx playwright test` 실패 | 완료 |
| T1 | 앱 뼈대와 멘토 데이터 · `mock-data-dev.md`의 `mentors` 9명을 그대로 옮긴다 · 크리스의 시간대 UTC+9 | `vite.config.ts` · `index.html` · `src/main.ts` · `src/data/mentors.ts` · `playwright.config.ts`(`webServer`) | `npm run dev`로 `/mentors`가 열린다 | 완료 |
| T2 | 필터 로직과 단위 테스트 · 선택지를 데이터에서 뽑는다 · "전체"는 거르지 않는다 · 시차는 절댓값이고 경계를 포함한다 · 국가 코드를 한글 이름으로 바꾼다 | `src/mentors/filter.ts` · `tests/unit/mentors/filter.test.ts` · `vite.config.ts`(Vitest `include`) · `package.json` | `npx vitest run` 통과 | 완료 |
| T3 | 멘토 찾기 화면 · 라벨이 붙은 `<select>` 4개 · [필터 적용] · "조건에 맞는 멘토 N명" · `data-testid="mentor-card"` 카드 | `src/pages/mentor-search.ts` · `src/main.ts`(화면 연결) · `index.html`(스타일) | `npx playwright test tests/e2e/US-1-1.spec.ts -g "AC-1\|AC-2\|AC-4\|AC-5"` 통과 | 완료 |
| T4 | 결과 없음 화면과 필터 초기화 · `data-testid="filter-summary"` 요약은 "전체"가 아닌 필터만 보인다 | `src/pages/mentor-search.ts` · `index.html`(스타일) | `npx playwright test tests/e2e/US-1-1.spec.ts -g "AC-3\|AC-6"` 통과 · `npm test` 전체 통과 | 완료 |

## 결정
- 스택은 Vite + 바닐라 TypeScript로 하고, 단위 테스트는 Vitest로 한다. UI 프레임워크를 쓰지 않는다. 화면 하나와 목 데이터만 있으므로 서버와 라우터를 두지 않는다. Vite 개발 서버는 모든 경로에 `index.html`을 주므로 `/mentors`가 열린다. ([ADR 0001](../../docs/adr/0001-frontend-stack.md))
- 화면은 DOM API로 직접 그린다. 필터 상태를 객체 하나에 두고, 상태가 바뀌면 렌더 함수가 결과 영역을 다시 그린다. 필터 로직(`filter.ts`)은 DOM과 분리해 단위 테스트한다.
- Vite 개발 서버 포트를 3000으로 맞춰 `playwright.config.ts`의 `baseURL`과 같게 한다.
- 단위 테스트는 모두 `tests/unit/` 밑에 둔다. Vitest는 `tests/unit/**/*.test.ts`만 읽고, Playwright는 `tests/e2e/`만 읽는다.
- `npm test`는 `vitest run`과 `playwright test`를 차례로 실행한다. DoD의 "단위 테스트와 함께 실행"을 명령 하나로 지키기 위해서다.
- 결과가 없으면 와이어프레임(`mentor-search-empty.png`)처럼 필터 4개를 숨기고 적용한 필터 요약을 보인다. [필터 초기화]는 필터 4개를 "전체"로 돌리고 필터를 다시 보인다.
- 빅테크 경험이 없는 멘토의 카드는 "빅테크 경험 없음"으로 보인다. spec에 문구가 없어 정한 값이다.
- T0은 plan.md보다 먼저 진행했다. 이후 스토리는 plan.md를 먼저 쓰고 확인을 받은 뒤 T0부터 진행한다.

## 남은 일
- [NEEDS CLARIFICATION]으로 남은 것은 없다.
- T0~T4를 모두 마쳤다. US 1-1의 AC 6개가 모두 인수 테스트를 통과한다.
