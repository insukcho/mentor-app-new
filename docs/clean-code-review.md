# 『클린 코드』 기준 소스 코드 수정 사항

로버트 C. 마틴 『클린 코드』(1판)를 기준으로 `src/`와 `tests/unit/`에서 고칠 곳을 뽑았다. 구조를 바꾸는 항목은 [refactoring-examples.md](./refactoring-examples.md)에 있으므로, 이 문서는 이름, 주석, 오류 처리, 경계, 테스트를 주로 다룬다.

- 줄 번호는 커밋 `32c3d9a`를 기준으로 한다.
- 장 번호와 17장 휴리스틱 번호(G5, N4 등)는 책을 옆에 두고 대조한 것이 아니다. 인용하기 전에 책과 맞춰 본다. 2판은 구성이 다르므로 번호가 맞지 않을 수 있다.
- 아래 수정 9개를 저장소 밖 복사본에 모두 적용해 검증했다. 타입 검사, 단위 테스트 118개(기존 113개와 새 경계 테스트 5개), 인수 테스트 31개가 통과했다. 이 저장소의 코드는 고치지 않았다.

## 한눈에 보기

"동작 변경"이 "있다"인 항목은 리팩터링이 아니라 결함 수정이다. 커밋을 따로 나눈다.

| # | 수정 사항 | 근거 | 동작 변경 | 우선순위 |
|---|---|---|---|---|
| 1 | 디코딩할 수 없는 주소를 처리한다 | 7장 오류 처리, G3 경계 동작 | 있다 | 높음 |
| 2 | 저장된 값의 항목까지 검증한다 | 7장 오류 처리, 8장 경계 | 있다 | 높음 |
| 3 | 없는 목표를 고치면 성공이라고 답하지 않는다 | 7장 오류 처리, G3 경계 동작 | 있다 | 보통 |
| 4 | 라우터를 시작하기 전의 화면 이동을 드러낸다 | G31 숨은 시간적 결합 | 있다 | 보통 |
| 5 | 사실과 다른 주석을 고친다 | 4장 주석, C2 쓸모없어진 주석 | 없다 | 높음 |
| 6 | 여러 뜻으로 쓰는 `input`과 모호한 이름을 바꾼다 | 2장 의미 있는 이름, N1, N4 | 없다 | 보통 |
| 7 | 긴 조건에 이름을 붙인다 | G28 조건을 캡슐화하라 | 없다 | 보통 |
| 8 | 흩어진 `'/mentors'`를 한곳에 둔다 | G5 중복, G25 이름 있는 상수 | 없다 | 보통 |
| 9 | 순서에 기대는 코드와 테스트 중복을 없앤다 | G22, 9장 단위 테스트 | 없다 | 낮음 |

---

## 1. 디코딩할 수 없는 주소에서 오류가 난다

**위치**: `src/router.ts:23-36`

**문제**: 주석은 "알 수 없는 주소는 모두 멘토 찾기로 본다"고 약속한다. 그런데 `matchRoute('/mentors/%')`는 `URIError: URI malformed`를 던진다. `render`가 이 오류를 받지 않으므로 화면을 그리지 못한다.

**수정**: 책은 try/catch 블록을 별도 함수로 뽑아 오류 처리만 맡기라고 권한다. 기존 본문은 `parseRoute`로 이름을 바꾼다.

```ts
/** 주소(pathname)를 화면으로 바꾼다. 알 수 없거나 디코딩할 수 없는 주소는 멘토 찾기로 본다. */
export function matchRoute(pathname: string): Route {
  try {
    return parseRoute(pathname);
  } catch (error) {
    if (error instanceof URIError) return { name: 'search' };
    throw error;
  }
}
```

## 2. 저장된 값을 겉모양만 확인한다

**위치**: `src/questionnaire/store.ts:33-40, 54-56`, `src/booking/store.ts:26-33, 39`

**문제**: 배열인지, 객체인지만 보고 안의 항목은 그대로 믿는다. localStorage는 사용자나 이전 버전의 앱이 바꿀 수 있는 외부 경계다. 아래 두 경우를 재현했다.

- `mentoring.questionnaires`가 `{"b-1":{"role":"x"}}`이면 `canShare`가 `TypeError`를 던진다.
- `mentoring.bookings`가 `[null]`이면 예약을 찾다가 `TypeError`를 던진다.

`src/goals/store.ts:23`은 이미 문자열만 걸러 읽는다. 저장소마다 확인하는 수준이 다른 점은 G11(일관성 부족)에도 해당한다.

**수정**

```ts
// questionnaire/store.ts
function isQuestionnaire(value: unknown): value is Questionnaire {
  const saved = value as Partial<Questionnaire> | null | undefined;
  return (
    typeof saved?.role === 'string' &&
    typeof saved.concern === 'string' &&
    typeof saved.savedAt === 'string' &&
    Array.isArray(saved.questions) &&
    saved.questions.every((question) => typeof question === 'string')
  );
}
// get()
const saved: unknown = readAll()[bookingId];
return isQuestionnaire(saved) ? saved : undefined;

// booking/store.ts
return Array.isArray(value) ? value.filter(isBooking) : [];
```

**함께 고칠 것**: 예약 id를 `FIRST_ID + all.length`로 만든다. 깨진 예약을 건너뛰면 개수가 줄어 이미 있는 id가 다시 나온다. 가장 큰 번호를 기준으로 바꾼다.

```ts
function nextId(bookings: Booking[]): string {
  const numbers = bookings.map((booking) => Number(booking.id.replace('b-', '')));
  return `b-${Math.max(FIRST_ID - 1, ...numbers) + 1}`;
}
```

## 3. 없는 목표를 고쳐도 성공이라고 답한다

**위치**: `src/goals/store.ts:43-47`

**문제**: 목표가 1개일 때 `update('s', 5, 'b')`는 아무것도 바꾸지 않고 `{ ok: true }`를 돌려준다. 지금 화면은 있는 목표만 고치므로 사용자가 겪지는 않지만, 앞으로 이 함수를 쓰는 코드가 실패를 알 수 없다.

**수정**

```ts
const goals = get(sessionId);
if (!(index in goals)) throw new RangeError(`${sessionId}에 ${index}번째 목표가 없다.`);
return write(sessionId, goals.map((old, i) => (i === index ? goal : old)));
```

`SaveResult`에 이유를 더하지 않고 예외를 던진다. `empty`와 `full`은 사용자가 만드는 예상한 결과이고, 없는 번호는 프로그래머의 실수다.

## 4. 라우터를 시작하기 전에 이동하면 조용히 무시한다

**위치**: `src/router.ts:54`

**문제**: `navigate`는 `startRouter`가 먼저 불려야 동작한다. 이 순서가 코드에 드러나지 않고, 어기면 주소만 바뀌고 화면은 그대로다.

**수정**

```ts
let renderRoute: () => void = () => {
  throw new Error('startRouter를 먼저 불러야 한다.');
};
```

## 5. 주석이 사실과 다르다

**위치**: `vite.config.ts:5`

**문제**: 주석은 "라우터가 없다"고 하지만 `src/router.ts`가 있다. 책은 오래된 주석이 코드에서 멀어져 독자를 속인다고 경고한다.

```ts
// 전: 라우터가 없다. 개발 서버가 /mentors 같은 모든 경로에 index.html을 준다.
// 후: 화면은 src/router.ts가 나눈다. 개발 서버는 /mentors 같은 모든 경로에 index.html을 준다.
```

## 6. 이름 하나가 여러 뜻을 가진다

| 위치 | 지금 이름 | 문제 | 바꿀 이름 |
|---|---|---|---|
| `src/pages/session-goals.ts:17` | `input` (입력칸) | 같은 파일의 40줄에서는 `input`이 화면에 넘기는 값과 콜백이다. | `textField` |
| `src/pages/session-goals.ts:40`, `booking.ts:42`, `questionnaire.ts:24` | `input: …Input` | 콜백까지 담고 있어 "입력"이 아니고, `'input'` 이벤트와도 헷갈린다. | `props: …Props` |
| `src/booking/slots.ts:16` | `parts` | 날짜 조각이 아니라 조각을 만드는 포맷터다. | `seoulSlotFormat` |
| `src/questionnaire/timing.ts:21` | `time` | 시각이 아니라 포맷터다. | `seoulTimeFormat` |
| `src/booking/store.ts:37` | `request(request)` | 함수와 매개변수의 이름이 같다. | `request(details)` |

`m`, `o`, `i`처럼 한 줄 안에서 끝나는 짧은 이름은 그대로 둔다. 이름 길이는 쓰이는 범위에 맞춘다(N5).

## 7. 긴 조건을 읽어야 뜻을 안다

**위치**: `src/router.ts:76-78`

**전**

```ts
if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
const link = (event.target as Element).closest('a');
if (!link || link.origin !== location.origin || link.target) return;
```

**후**

```ts
if (event.defaultPrevented || !isPlainLeftClick(event)) return;
const link = (event.target as Element).closest('a');
if (!link || !opensInApp(link)) return;

/** 새 탭 열기 같은 보조 키 없이 왼쪽 버튼만 눌렀는지 본다. */
function isPlainLeftClick(event: MouseEvent): boolean {
  const withModifier = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
  return event.button === 0 && !withModifier;
}

/** 같은 사이트를 지금 창에서 여는 링크인지 본다. */
function opensInApp(link: HTMLAnchorElement): boolean {
  return link.origin === location.origin && !link.target;
}
```

## 8. `'/mentors'`가 네 파일에 흩어져 있다

**위치**: `src/main.ts:28, 41, 48, 59, 65`, `src/pages/mentor-profile.ts:39`, `src/pages/mentor-search.ts:54`, `src/router.ts:39`

**문제**: 다른 화면의 주소는 `profilePath` 같은 함수가 `src/router.ts`에서 만든다. 멘토 찾기 주소만 문자열로 여덟 번 적혀 있다.

**수정**: `src/router.ts`에 상수를 두고 모두 가져다 쓴다.

```ts
/** 멘토 찾기 주소 */
export const SEARCH_PATH = '/mentors';
```

## 9. 순서에 기대는 코드와 테스트 중복이 있다

**마지막 줄이 상태라고 가정한다** (`src/pages/booking-complete.ts:20-30`): `details.lastElementChild!`에 상태용 클래스를 붙인다. 줄을 하나 더하면 엉뚱한 줄에 클래스가 붙는다. 상태 줄을 만들 때 클래스를 함께 준다.

```ts
detailRow('시간', slotDateLabel(booking.at)),
detailRow('진행 방식', MODE_LABELS[booking.mode]),
detailRow('상태', STATUS_LABELS[booking.status], 'booking-details__status'),
```

**`memoryStorage`가 테스트 파일 네 개에 복사돼 있다** (`tests/unit/{booking,goals,questionnaire,action-plan}/store.test.ts`): 9장은 테스트 코드도 실제 코드만큼 깨끗하게 유지하라고 한다. `tests/unit/support/memory-storage.ts`로 옮긴다.

---

## 새로 쓴 경계 테스트

T5(경계 조건을 테스트하라)에 따라 쓴 테스트다. 앞의 네 개는 고치기 전 코드에서 실패하고 고친 뒤 통과했다. 마지막 하나는 2번을 고치는 도중에 생긴 결함을 잡았다.

- 디코딩할 수 없는 주소는 멘토 찾기로 본다.
- 없는 목표를 고치면 오류를 던진다.
- 항목이 빠진 질문지는 없는 것으로 본다.
- 예약이 아닌 값은 건너뛴다.
- 건너뛴 예약이 있어도 새 id가 겹치지 않는다.

## 정책을 먼저 정해야 하는 것

정해지지 않은 정책이라 수정안을 쓰지 않는다.

- **읽을 수 없는 데이터를 덮어쓴다.** 저장된 JSON이 깨졌으면 `catch`가 빈 값으로 보고, 다음 저장이 원래 값을 지운다. `mentoring.bookings`로 재현했다. 원래 값을 따로 남길지, 사용자에게 알릴지 정한다.
- **저장 실패를 알리지 않는다.** `setItem`은 저장 공간이 부족하면 예외를 던지는데 받는 곳이 없다. 사용자에게 무엇을 보여 줄지 정한다. 이 항목은 코드를 읽고 판단했고 재현하지 않았다.

## 책과 다르게 그대로 두는 것

- **주석의 AC 번호와 plan.md 언급**: C1(부적절한 정보)로 볼 수 있다. 이 저장소는 AC로 명세와 코드를 이으므로 그대로 둔다.
- **바꾼 값을 돌려주는 명령** (`toggleDone`, `save`): 3장의 명령과 조회 분리에 어긋난다. 나누면 화면이 저장 뒤 다시 읽어야 하고 얻는 것이 적다.
- **20줄이 넘는 화면 함수**: 3장은 함수를 아주 작게 만들라고 한다. 길이만 보고 나누지 않고, [refactoring-examples.md](./refactoring-examples.md)의 2번, 4번, 9번처럼 책임이 섞인 함수만 나눈다.

## 작업 순서

1. **5번**: 주석만 고치므로 바로 할 수 있다.
2. **1번 → 2번 → 3번 → 4번**: 경계 테스트를 먼저 쓰고 고친다.
3. **6번 → 7번 → 8번 → 9번**: 동작이 그대로인지 기존 테스트로 확인한다.

1번부터 4번은 동작이 바뀌므로 구현하기 전에 plan.md를 쓰고 확인받는다.
