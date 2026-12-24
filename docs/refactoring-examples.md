# 『리팩터링』 예시 소스 코드 후보

마틴 파울러 『리팩터링』 2판의 기법으로 고칠 만한 코드를 `src/`에서 골랐다. 후보마다 고칠 위치, 근거가 되는 챕터, 고친 뒤의 코드를 적는다.

- 줄 번호는 커밋 `32c3d9a`를 기준으로 한다.
- 절 번호와 기법 이름은 책을 옆에 두고 대조한 것이 아니다. 원고에 싣기 전에 책과 맞춰 본다.
- 고친 뒤의 코드 9개를 저장소 밖 복사본에 모두 함께 적용해 검증했다. 타입 검사, 단위 테스트 113개, 인수 테스트 31개가 테스트 수정 없이 통과했다. 이 저장소의 `src/`는 고치지 않았다.

## 한눈에 보기

추천도는 책의 예시로 쓰기에 얼마나 좋은지를 뜻한다. 코드가 얼마나 나쁜지를 뜻하지 않는다.

| # | 대상 | 악취 (3장) | 적용할 기법 | 추천도 | 난이도 |
|---|---|---|---|---|---|
| 1 | 저장소 4개의 JSON 읽기 | 3.2 중복 코드 | 6.1 함수 추출하기, 8.1 함수 옮기기 | ★★★ | 쉬움 |
| 2 | `main.ts`의 `render` | 3.3 긴 함수, 3.2 중복 코드 | 10.1 조건문 분해하기, 6.1 함수 추출하기 | ★★★ | 보통 |
| 3 | `remainingLabel` | 3.1 기이한 이름 | 6.11 단계 쪼개기, 10.3 중첩 조건문을 보호 구문으로 바꾸기, 9.6 매직 리터럴 바꾸기 | ★★★ | 쉬움 |
| 4 | `mountMentorSearch` | 3.3 긴 함수, 3.7 뒤엉킨 변경 | 6.1 함수 추출하기, 8.1 함수 옮기기 | ★★★ | 어려움 |
| 5 | 진행 방식 문구 | 3.8 산탄총 수술 | 8.2 필드 옮기기 | ★★ | 쉬움 |
| 6 | 경력 · 전문 분야 영역 | 3.2 중복 코드 | 11.2 함수 매개변수화하기, 6.8 매개변수 객체 만들기 | ★★ | 쉬움 |
| 7 | 멘토 머리말 | 3.2 중복 코드 | 6.1 함수 추출하기, 8.4 문장을 호출한 곳으로 옮기기 | ★★ | 쉬움 |
| 8 | `matchRoute` | 3.2 중복 코드 | 7.9 알고리즘 교체하기 | ★★ | 보통 |
| 9 | `mountQuestionnaire` | 3.3 긴 함수 | 8.6 문장 슬라이드하기, 10.1 조건문 분해하기, 8.9 죽은 코드 제거하기 | ★★ | 보통 |

하나만 고른다면 1번을 권한다. 짧고, 중복이 한눈에 보이고, 저장소마다 단위 테스트가 있어 4장(테스트 구축하기)과도 이어진다. 1장처럼 여러 단계로 이어지는 긴 예시가 필요하면 4번을 권한다.

---

## 1. 저장소 4개가 같은 방식으로 JSON을 읽는다

**위치**: `src/booking/store.ts:26-33`, `src/goals/store.ts:12-19`, `src/questionnaire/store.ts:33-40`, `src/action-plan/store.ts:21-28`

**문제**: `getItem → JSON.parse → 형태 확인 → 실패하면 기본값` 흐름이 네 번 나온다. 저장소 공용 타입 `KeyValueStorage`도 예약 모듈(`src/booking/store.ts:18`)에 있어 나머지 저장소 세 개가 예약 모듈에 의존한다.

**전** (`src/goals/store.ts`)

```ts
const readAll = (): Record<string, unknown> => {
  try {
    const value = JSON.parse(storage.getItem(KEY) ?? '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
};
```

**후**

```ts
// src/storage.ts
export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>;

/** 저장된 JSON을 읽는다. 값이 없으면 null, 읽을 수 없으면 undefined를 돌려준다. */
export function readJson(storage: KeyValueStorage, key: string): unknown {
  try {
    return JSON.parse(storage.getItem(key) ?? 'null');
  } catch {
    return undefined;
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// src/goals/store.ts
const readAll = (): Record<string, unknown> => {
  const value = readJson(storage, KEY);
  return isRecord(value) ? value : {};
};
```

**순서**: 저장소 하나에서 함수를 추출하고 테스트한다. 나머지 저장소를 하나씩 바꾸며 그때마다 테스트한다. 마지막에 `KeyValueStorage`를 옮긴다. 단위 테스트가 이 타입을 예약 모듈에서 가져오므로, 예약 모듈에서 다시 내보내면 테스트를 고치지 않아도 된다.

**책에서 짚을 점**: 형태 확인까지 한 함수에 넣지 않는다. 저장소마다 기대하는 형태가 다르므로 정말 같은 부분만 추출한다.

## 2. `render`가 모든 화면의 준비를 떠안는다

**위치**: `src/main.ts:23-73`

**문제**: 화면이 늘 때마다 `if` 블록이 하나씩 붙어 50줄이 됐다. 예약과 멘토를 찾는 코드는 38-41줄과 45-48줄에 똑같이 있다.

**전** (요약)

```ts
if (route.name === 'bookingComplete') {
  const booking = bookings.get(route.bookingId);
  const mentor = booking && mentors.find((m) => m.name === booking.mentor);
  if (!booking || !mentor) return redirect('/mentors');
  return mountBookingComplete(root, booking, mentor);
}
if (route.name === 'questionnaire') {
  const booking = bookings.get(route.bookingId);
  const mentor = booking && mentors.find((m) => m.name === booking.mentor);
  if (!booking || !mentor) return redirect('/mentors');
  return mountQuestionnaire(root, booking, mentor, { /* … */ });
}
```

**후** (요약)

```ts
function findBookingWithMentor(bookingId: string) {
  const booking = bookings.get(bookingId);
  const mentor = booking && findMentor(booking.mentor);
  return booking && mentor ? { booking, mentor } : undefined;
}

function showBookingComplete(bookingId: string): void {
  const found = findBookingWithMentor(bookingId);
  if (!found) return toSearch();
  mountBookingComplete(root, found.booking, found.mentor);
}

function render(): void {
  const route = matchRoute(location.pathname);
  switch (route.name) {
    case 'profile': return showProfile(route.mentorName);
    case 'booking': return showBooking(route.mentorName);
    case 'bookingComplete': return showBookingComplete(route.bookingId);
    case 'questionnaire': return showQuestionnaire(route.bookingId);
    case 'home': return showHome();
    case 'sessionGoals': return showSessionGoals(route.sessionId);
    case 'search': return mountMentorSearch(root, mentors);
  }
}
```

**책에서 짚을 점**: 10.4(조건부 로직을 다형성으로 바꾸기)까지 갈 필요가 없다. 화면 이름으로 나누는 곳이 `render` 하나뿐이라 3.12(반복되는 switch문)에 해당하지 않는다. 줄 수도 75줄에서 98줄로 는다. 리팩터링의 목적이 줄 수를 줄이는 데 있지 않다는 점을 보여 줄 수 있다.

## 3. `remainingLabel`이 계산과 표기를 한 줄에 섞는다

**위치**: `src/questionnaire/timing.ts:13-19`

**문제**: 17줄 하나가 "0시간은 숨긴다", "0분은 숨긴다", "둘 다 0이면 0분을 보인다"를 함께 처리한다. `rest`라는 이름은 남은 분을 뜻한다고 알려 주지 않는다. `60`도 이름 없이 쓰인다.

**전**

```ts
export function remainingLabel(sessionAt: string, now: Date): string {
  const minutes = Math.max(0, Math.floor((Date.parse(sessionAt) - now.getTime()) / MINUTE));
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const text = [hours > 0 ? `${hours}시간` : '', hours === 0 || rest > 0 ? `${rest}분` : ''].filter(Boolean).join(' ');
  return `세션까지 ${text}`;
}
```

**후**

```ts
type Remaining = { hours: number; minutes: number };

/** 세션까지 남은 시간을 분 단위로 내려 계산한다. 지난 세션은 0분이다. */
function remainingTime(sessionAt: string, now: Date): Remaining {
  const total = Math.max(0, Math.floor((Date.parse(sessionAt) - now.getTime()) / MINUTE));
  return { hours: Math.floor(total / MINUTES_PER_HOUR), minutes: total % MINUTES_PER_HOUR };
}

/** "24시간" · "1시간 30분" · "45분" */
function durationText({ hours, minutes }: Remaining): string {
  if (hours === 0) return `${minutes}분`;
  if (minutes === 0) return `${hours}시간`;
  return `${hours}시간 ${minutes}분`;
}

export function remainingLabel(sessionAt: string, now: Date): string {
  return `세션까지 ${durationText(remainingTime(sessionAt, now))}`;
}
```

**책에서 짚을 점**: 1장의 "계산 단계와 포맷팅 단계 분리하기"를 작은 크기로 되풀이하는 예시다. 순수 함수라 독자가 따라 하기 쉽다.

## 4. `mountMentorSearch` 안에 필터 규칙이 갇혀 있다

**위치**: `src/pages/mentor-search.ts:30-135`

**문제**: 106줄짜리 함수가 선택지 정의, 쿼리 값 검증, URL 저장, 폼 만들기, 결과 그리기를 모두 한다. `knownFilters`(40-47줄)와 `summaryText`(94-99줄)는 DOM과 무관한데도 화면 함수 안에 있어 단위 테스트를 할 수 없다. 도메인 로직을 DOM과 분리한다는 저장소 규칙과도 어긋난다.

**전**

```ts
const knownFilters = (filters: Filters): Filters => {
  const known: Filters = { ...ALL_FILTERS };
  for (const field of fields) {
    const value = filters[field.key];
    if (value !== null && field.options.some((o) => o.value === String(value))) Object.assign(known, { [field.key]: value });
  }
  return known;
};

const summaryText = (filters: Filters): string => {
  const labels = fields
    .filter((field) => filters[field.key] !== null)
    .map((field) => field.options.find((o) => o.value === String(filters[field.key]))!.label);
  return ['필터', ...labels].join(' · ');
};
```

**후**: `fields` 배열과 두 함수를 `src/mentors/filter-fields.ts`로 옮긴다.

```ts
export function filterFields(list: Mentor[]): FilterField[] { /* 기존 fields 배열 */ }

const selectedOption = (field: FilterField, filters: Filters) =>
  field.options.find((o) => o.value === String(filters[field.key]));

export function knownFilters(fields: FilterField[], filters: Filters): Filters {
  const known = fields.filter((field) => selectedOption(field, filters));
  return { ...ALL_FILTERS, ...Object.fromEntries(known.map(({ key }) => [key, filters[key]])) };
}

export function filterSummary(fields: FilterField[], filters: Filters): string {
  const labels = fields.flatMap((field) => selectedOption(field, filters)?.label ?? []);
  return ['필터', ...labels].join(' · ');
}
```

**순서**: 클로저로 쓰던 `fields`를 매개변수로 바꾼다(6.5 함수 선언 바꾸기). 테스트한 뒤 함수를 옮긴다(8.1). 마지막에 두 함수에 겹치는 선택지 찾기를 `selectedOption`으로 추출한다(6.1).

**책에서 짚을 점**: 중첩 함수를 옮기려면 클로저가 붙잡은 변수부터 매개변수로 드러내야 한다. 옮긴 뒤에는 단위 테스트를 새로 쓸 수 있다.

## 5. 진행 방식 문구가 두 곳에 있다

**위치**: `src/pages/booking.ts:15-18`(`MODES`), `src/pages/booking-complete.ts:7`(`MODE_LABELS`)

**문제**: "대면"을 "오프라인"으로 바꾸려면 두 파일을 고쳐야 한다. 질문지 화면과 세션 내역 화면은 문구 하나를 쓰려고 예약 완료 화면을 import한다.

**전**

```ts
// booking.ts
const MODES: { value: Mode; label: string }[] = [
  { value: 'online', label: '온라인' },
  { value: 'offline', label: '대면' },
];
// booking-complete.ts
export const MODE_LABELS: Record<Mode, string> = { online: '온라인', offline: '대면' };
```

**후**

```ts
// src/booking/mode.ts
/** 진행 방식의 화면 문구. 선택지 순서도 이 순서를 따른다. */
export const MODE_LABELS: Record<Mode, string> = { online: '온라인', offline: '대면' };

// booking.ts
const MODES = Object.keys(MODE_LABELS) as Mode[];
// …
...MODES.map((mode) => choice('mode', mode, MODE_LABELS[mode], noSlot)),
```

**책에서 짚을 점**: 코드가 짧아 산탄총 수술을 설명하기 좋다. 8.2는 원래 레코드나 클래스의 필드를 다루므로, 모듈 상수에 응용한 예라고 밝힌다.

## 6. 경력 영역과 전문 분야 영역이 닮았다

**위치**: `src/pages/mentor-profile.ts:18-36`

**문제**: `careerSection`과 `specialtiesSection`은 "목록이 있으면 `ul`, 없으면 안내, 비었으면 클래스 추가"라는 같은 흐름을 따르고 값만 다르다.

**전**

```ts
function specialtiesSection(mentor: Mentor): HTMLElement {
  const body =
    mentor.specialties.length > 0
      ? el('ul', { className: 'tags' }, ...mentor.specialties.map((s) => el('li', {}, s)))
      : emptyNote('등록된 전문 분야 정보가 없습니다.');
  const node = section('profile-specialties', '전문 분야', body);
  node.classList.toggle('profile-section--empty', mentor.specialties.length === 0);
  return node;
}
// careerSection도 같은 흐름이고, 목록 앞에 "총 경력" 줄이 하나 더 있다.
```

**후**

```ts
type ListSection = { id: string; title: string; intro?: Node[]; listClass: string; items: string[]; emptyText: string };

function listSection({ id, title, intro = [], listClass, items, emptyText }: ListSection): HTMLElement {
  const empty = items.length === 0;
  const body = empty ? emptyNote(emptyText) : el('ul', { className: listClass }, ...items.map((item) => el('li', {}, item)));
  const node = section(id, title, ...intro, body);
  node.classList.toggle('profile-section--empty', empty);
  return node;
}

function specialtiesSection(mentor: Mentor): HTMLElement {
  return listSection({
    id: 'profile-specialties',
    title: '전문 분야',
    listClass: 'tags',
    items: mentor.specialties,
    emptyText: '등록된 전문 분야 정보가 없습니다.',
  });
}
```

**책에서 짚을 점**: 매개변수가 여섯 개라 3.4(긴 매개변수 목록)로 넘어가기 쉽다. 매개변수 객체로 묶는 이유를 함께 설명한다. 중복이 두 번뿐이므로 "세 번 나오면 리팩터링한다"는 2장의 원칙과 견주어 토론할 수도 있다.

## 7. 멘토 머리말을 두 화면이 따로 만든다

**위치**: `src/pages/booking.ts:26-40`, `src/pages/mentor-profile.ts:49-60`

**문제**: 사진 자리와 `profileMeta` 줄이 같고 가운데 소개 줄만 다르다.

**후**

```ts
// src/pages/mentor-header.ts
export function mentorHeader(mentor: Mentor, ...intro: HTMLElement[]): HTMLElement {
  return el(
    'div',
    { className: 'profile-header' },
    el('div', { className: 'photo', ariaHidden: 'true' }, '사진'),
    el('div', {}, ...intro, el('p', { className: 'profile-header__meta' }, profileMeta(mentor, CHRIS_UTC))),
  );
}

// mentor-profile.ts
const header = mentorHeader(
  mentor,
  el('p', { className: 'profile-header__name' }, el('strong', {}, mentor.name), ` · ${mentor.title}`),
);
```

**책에서 짚을 점**: 다른 부분을 플래그로 나누면(`mentorHeader(mentor, true)`) 11.3(플래그 인수 제거하기)이 경고하는 모양이 된다. 달라지는 부분은 호출한 곳에 남긴다.

## 8. `matchRoute`가 같은 세 줄을 되풀이한다

**위치**: `src/router.ts:15-36`

**문제**: `exec → 확인 → decodeURIComponent` 묶음이 다섯 번 나온다. 화면을 더하려면 정규식 상수와 분기를 따로 더해야 한다.

**후**

```ts
const ROUTES: { pattern: RegExp; toRoute: (param: string) => Route }[] = [
  { pattern: /^\/home\/?$/, toRoute: () => ({ name: 'home' }) },
  { pattern: /^\/mentors\/([^/]+)\/?$/, toRoute: (mentorName) => ({ name: 'profile', mentorName }) },
  { pattern: /^\/mentors\/([^/]+)\/booking\/?$/, toRoute: (mentorName) => ({ name: 'booking', mentorName }) },
  // … 나머지 화면
];

export function matchRoute(pathname: string): Route {
  for (const { pattern, toRoute } of ROUTES) {
    const match = pattern.exec(pathname);
    if (match) return toRoute(decodeURIComponent(match[1] ?? ''));
  }
  return { name: 'search' };
}
```

**책에서 짚을 점**: `decodeURIComponent('%')`는 `URIError`를 던지므로 `/mentors/%` 같은 주소는 전에도 후에도 오류가 난다. 리팩터링은 겉보기 동작을 바꾸지 않으므로 여기서 고치지 않고 따로 고친다. 2장의 "두 개의 모자"를 설명하기 좋다.

## 9. `mountQuestionnaire`에 두 화면이 섞여 있다

**위치**: `src/pages/questionnaire.ts:24-104`

**문제**: 편집 화면과 잠긴 화면이 한 함수에 있다. `locked`를 50줄과 80줄에서 따로 확인하고, 77줄에서 정한 `submit.disabled`를 83줄에서 덮어쓴다. 27줄의 `savedAt: ''`는 읽는 곳이 없다.

**후** (요약)

```ts
const draft = saved ?? emptyDraft();
// … 입력칸과 폼 만들기
autosave.hidden = true;

const showLocked = () => {
  for (const control of [role, concern, ...questions, submit]) control.disabled = true;
  submit.textContent = '읽기 전용';
  const notice = el('p', { className: 'lock-notice' }, '원활한 상담 준비를 위해 세션 2시간 전부터는 질문지 수정이 제한됩니다.');
  root.replaceChildren(el('h1', {}, '사전 질문지'), summary, notice, form);
};

const showEditable = () => {
  const refresh = () => {
    submit.disabled = !canShare(current());
  };
  refresh();
  if (saved) showSaved(saved);
  // … input · submit 이벤트 연결
  root.replaceChildren(el('h1', {}, '사전 질문지'), summary, form);
};

if (locked) showLocked();
else showEditable();
```

**순서**: 쓰지 않는 `savedAt: ''`를 지운다(8.9). 편집할 때만 필요한 문장을 한데 모은다(8.6). 두 갈래를 함수로 추출한다(10.1).

**책에서 짚을 점**: 전체 길이는 104줄에서 105줄로 거의 같다. 줄 수가 아니라 조건을 확인하는 곳이 두 곳에서 한 곳으로 준 것이 성과다.

---

## 고치지 않기를 권하는 코드

책에 "리팩터링하지 말아야 할 때"의 예로 쓸 수 있다.

- **`filterMentors`의 조건 네 개** (`src/mentors/filter.ts:51-59`): 모양은 반복되지만 한눈에 읽힌다. 규칙 객체로 일반화하면 3.15(추측성 일반화)가 되기 쉽다.
- **`SaveResult`** (`src/goals/store.ts:7`): 11.12(오류 코드를 예외로 바꾸기)를 떠올리기 쉽다. 빈 입력은 예외 상황이 아니라 예상한 결과이고, 타입이 확인을 강제하므로 그대로 둔다.
- **`string`으로 둔 시각** (`src/booking/slots.ts`): `Date.parse`가 되풀이되어 7.3(기본형을 객체로 바꾸기)의 후보다. 다만 저장 형식과 테스트 데이터까지 번지므로 지금 규모에서는 이득이 작다.

## 책에 싣는 순서

1. **3번**: 순수 함수 하나로 몸을 푼다.
2. **1번**: 여러 파일의 중복을 테스트에 기대어 없앤다.
3. **5번 → 7번 → 6번**: 중복의 세 가지 모양(값, 구조, 흐름)을 견준다.
4. **2번 → 8번**: 조건 분기를 정리한다.
5. **9번 → 4번**: 긴 함수를 단계별로 나눈다.
