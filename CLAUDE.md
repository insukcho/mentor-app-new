# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 저장소 성격

명세 우선(intent → spec → plan) 문서로 스토리를 정하고, 승인된 plan.md대로 구현한다. US 1-1(조건으로 멘토 찾기), US 1-2(멘토 프로필 확인하기), US 1-3(상담 시간 확인과 예약), US 1-4(사전 질문지 작성·공유하기)를 구현했다. 제품은 2년차 빅테크 개발자 "크리스"가 멘토를 찾고, 상담을 예약하고, 상담 뒤 실행 목표를 관리하는 멘토링 서비스다.

## 구조와 흐름

- `intent/persona.png`, `intent/storyboard.png`: 모든 intent.md의 근거 자료다. 스토리보드는 장면 번호(예: 장면 03)로 인용한다.
- `intent/[US n-m] 제목/`: 스토리마다 폴더 하나를 둔다. 현재 `userstory.md`와 `wireframes/*.png`가 있다. 여기에 `intent.md`, `spec.md`, `plan.md`를 더한다. 폴더 이름이 기준이다. 문서의 `**Story**` 줄에 폴더 이름을 그대로 적는다.
  - US 1-x: 멘토 검색, 프로필, 예약, 사전 질문지
  - US 2-x: 실행 목표, 오늘의 목표, 알림, 성장 회고
- `intent/_template/`: `intent.md`(문제·기대 결과·제약·범위 밖·열린 질문), `spec.md`(User Story·Given/When/Then AC·와이어프레임 연결), `plan.md`(AC→태스크 표, 태스크 하나에 커밋 하나). 템플릿 안의 HTML 주석 안내는 내용을 다 쓴 뒤 지운다.
- 순서: intent.md → spec.md → (사람이 spec 승인) → plan.md → 구현. plan.md는 spec.md가 승인된 뒤에만 쓴다.
- `mock-data-dev.md`: 개발용 목 데이터(멘토 9명과 스토리별 fixture)와 AC→데이터 연결표가 있다. 기존 필드(`name`, `title`, `bigTech`, `years`, `country`, `utc`)의 값과 순서를 바꾸지 않는다. US 1-1 기대 결과(Mina, Hana)와 시차 계산이 바뀌지 않게 하려는 것이다. 시각은 서울(`+09:00`)로 적고 저장·비교는 UTC로 한다. 인수 테스트는 fixture에 적힌 `now`로 시계를 고정한다.
- `src/`: 앱 코드다. `src/data/`에 목 데이터를, `src/<도메인>/`에 DOM과 분리한 로직을, `src/pages/`에 화면을 둔다. `src/router.ts`가 History API로 `/mentors`(멘토 찾기), `/mentors/<이름>`(프로필), `/mentors/<이름>/booking`(멘토 선택), `/bookings/<id>`(예약 요청 완료)를 나눈다. 코드에서는 이 경로를 그대로 쓰고, 링크의 `href`에는 `toUrl()`로 배포 하위 경로(`/mentor-app-new`)를 붙인다. 서버가 없으므로 예약 요청은 localStorage(`mentoring.bookings`)에 저장한다.
- `tests/e2e/US-n-m.spec.ts`: 스토리별 Playwright 인수 테스트를 둔다.
- `tests/unit/`: 단위 테스트(`*.test.ts`)는 모두 여기에 둔다. `src/` 옆에 두지 않는다.
- `docs/adr/`: 저장소 전체에 걸친 결정을 ADR로 둔다. 스택은 `docs/adr/0001-frontend-stack.md`(Vite + 바닐라 TypeScript)를 따른다. 스택을 바꾸려면 새 ADR을 먼저 쓰고 확인받는다.

## 작업 순서 규약

- 구현을 시작하기 전에 반드시 그 스토리의 plan.md를 먼저 쓰고 사용자의 확인을 받는다. 인수 테스트(T0), 프로젝트 설정, 의존성 설치도 구현에 포함한다.
- 사용자가 "테스트부터 써줘"처럼 특정 단계만 요청해도, plan.md가 없거나 확인받지 않았으면 plan.md부터 쓰고 확인을 받는다.
- 확인받은 plan.md의 태스크 순서대로 진행하고, 태스크를 마칠 때마다 상태를 갱신한다. 계획과 달라지는 일은 먼저 plan.md를 고치고 다시 확인받는다.

## 문서 규약

- intent.md는 페르소나와 스토리보드에 근거가 있는 문장만 쓴다. 문장마다 근거 번호를 붙인다. 예: `(① 페르소나)`, `(② 장면 05)`
- 정해지지 않은 정책은 추측하지 않는다. intent.md의 열린 질문과 spec.md의 `[NEEDS CLARIFICATION]`에 남기고 구현하지 않는다. 열린 질문은 구현에 꼭 필요할 때만 넣는다.
- 인수 조건은 Given · When · Then으로 쓰고 `US-n-m/AC-k` ID를 붙인다. Then은 화면에서 확인할 수 있게 쓴다.
- 와이어프레임의 화면 요소에 AC 번호를 붙이고, spec.md에 이미지 경로(`./wireframes/<파일>.png`)와 함께 적는다.
- 짧고 간결하게 쓴다.

## 문장 규칙

- 문장을 끝까지 쓴다. 명사로 끝내지 않는다.
- 대상을 이름으로 쓴다. '해당', '그것'을 쓰지 않는다.
- 끝맺음은 '~한다'로 맞춘다.

## Git 규약

- `main`에는 PR 필수 ruleset이 있어 바로 push할 수 없다. 구현은 작업 브랜치(예: `feat/us-2-1-2-2`)에서 하고 PR로 `main`에 합친다.
- Claude는 확인받은 plan.md의 태스크를 마칠 때마다 그 태스크의 변경만 커밋하고 작업 브랜치에 push한다. 허락을 따로 받지 않는다. 커밋 메시지에 `Co-Authored-By` 줄을 넣지 않는다.
- 작업 브랜치를 만들 때는 브랜치 이름을 사용자에게 알린다. `main`에서 직접 커밋하거나 `main`에 push하지 않는다.
- 그 밖에 저장소 형상을 바꾸는 git 명령은 사용자에게 허락을 받은 뒤에만 실행한다. `merge`, `rebase`, `reset`, `revert`, `cherry-pick`, `tag`, `branch -d`, `stash`, force push 같은 명령이 여기에 속한다. PR merge도 여기에 속한다. 실행하기 전에 명령과 대상을 사용자에게 보여 준다. 한 번 받은 허락은 그 명령에만 쓴다.
- `status`, `diff`, `log`, `show`처럼 형상을 바꾸지 않는 조회 명령은 허락 없이 실행한다.
- 커밋한 뒤에는 커밋 해시와 바뀐 내용을 사용자에게 알리고, plan.md의 태스크 상태에 커밋 해시를 적는다.

## 이슈와 PR

- 모든 PR에는 근거 이슈가 있어야 한다.
- 이슈가 없으면 초안을 보여주고, 허락받은 뒤 만든다.
- PR 본문에 `Closes #번호`를 적는다.
- 오타 같은 사소한 수정은 예외로 한다.

## Definition of Done (구현 시)

- 요청이나 이슈에 명시된 인수 조건을 모두 충족한다.
- AC마다 `// AC: US-n-m/AC-k` 주석이 달린 인수 테스트가 있다. 단위 테스트와 함께 실행해 통과한다.
- 최종 응답에 충족한 인수 조건, 실행한 검증 명령, 통과 여부(또는 미실행 사유)를 정리한다.

## 명령

- `npm run check:ac`: `scripts/check-ac.mjs`가 모든 spec.md의 `### AC-k`마다 `tests/`에 `// AC: US-n-m/AC-k` 주석이 있는지 확인한다.
- `npm run dev`: Vite 개발 서버를 `http://localhost:3000/mentor-app-new/`에 띄운다. 멘토 찾기 화면은 `/mentor-app-new/mentors`다.
- `npm test`: 단위 테스트(`vitest run`)를 실행한 뒤 인수 테스트(`playwright test`)를 실행한다. 처음에는 `npx playwright install chromium`으로 브라우저를 설치한다.
- `npm run test:unit` · `npm run test:e2e`: 단위 테스트와 인수 테스트를 따로 실행한다.
- `npm run typecheck`: `tsc`로 타입을 검사한다.
- `npm run lint`: ESLint로 `src/`와 `tests/`를 검사한다. 오류가 나오면 규칙을 끄지 않고 코드를 고친다.
- `npm run check`: `check:ac` → `typecheck` → `lint` → `test` 순서로 실행한다. 앞 단계가 실패하면 멈춘다.
- 인수 테스트 하나만 실행: `npx playwright test tests/e2e/US-1-1.spec.ts -g "AC-1"`
- 인수 테스트는 `playwright.config.ts`의 `webServer`가 앱을 빌드하고 `scripts/serve-pages.mjs`로 4173번 포트에 띄워 실행한다. 이 서버는 GitHub Pages처럼 없는 경로에 `404.html`을 준다. `BASE_URL`을 주면 서버를 띄우지 않고 그 주소의 앱을 테스트한다. `BASE_URL`은 `http://localhost:<포트>/mentor-app-new/`처럼 `/`로 끝낸다.
- 인수 테스트는 `page.goto('mentors')`처럼 `/`로 시작하지 않는 상대 경로로 연다. `/`로 시작하면 하위 경로가 빠진다.
- 인수 테스트는 마크업에 묶이지 않도록 라벨(`getByLabel('경력')` 같은 네이티브 `<select>`), 버튼 이름, 화면 문구, `data-testid`(`mentor-card`, `filter-summary`)로 요소를 찾는다.
