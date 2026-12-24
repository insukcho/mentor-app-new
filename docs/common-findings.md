# 두 책이 함께 가리키는 수정 사항

[refactoring-examples.md](./refactoring-examples.md)(『리팩터링』)와 [clean-code-review.md](./clean-code-review.md)(『클린 코드』)가 **같은 코드**를 지적한 곳만 모았다. 자세한 전후 코드는 두 문서에 있으므로 여기서는 겹치는 이유와 합치는 방법을 적는다.

- 줄 번호는 커밋 `32c3d9a`를 기준으로 한다. 장과 절 번호는 앞의 두 문서와 같이 책과 대조해야 한다.
- 표의 R은 『리팩터링』 문서의 항목 번호, C는 『클린 코드』 문서의 항목 번호다.
- 아래 5곳의 수정안을 저장소 밖 복사본에서 합쳐 검증했다. 타입 검사, 단위 테스트 117개(기존 113개와 경계 테스트 4개), 인수 테스트 31개가 통과했다. 이 저장소의 코드는 고치지 않았다.

## 한눈에 보기

| 순위 | 코드 | 『리팩터링』이 보는 문제 | 『클린 코드』가 보는 문제 | 항목 |
|---|---|---|---|---|
| 1 | 저장소의 JSON 읽기 | 같은 읽기 코드가 네 번 나온다. | 읽은 값의 항목을 검증하지 않는다. | R1 · C2 |
| 2 | `matchRoute` | 같은 세 줄이 다섯 번 나온다. | 디코딩할 수 없는 주소에서 오류가 난다. | R8 · C1 |
| 3 | `main.ts`의 `render` | 함수가 길고 예약 찾기가 중복된다. | `'/mentors'`가 다섯 번 나온다. | R2 · C8 |
| 4 | `mountQuestionnaire` | 편집 화면과 잠긴 화면이 섞여 있다. | `input`이라는 이름이 모호하다. | R9 · C6 |
| 5 | `mountMentorSearch` | 필터 규칙이 화면 함수에 갇혀 있다. | 화면이 주소 문자열을 직접 안다. | R4 · C8 |

순위는 결함이 함께 있는지를 먼저 보고, 다음으로 고쳤을 때 줄어드는 중복을 봤다. 1위와 2위에는 재현한 결함이 있다.

## 두 책의 관점이 갈리는 지점

『리팩터링』 문서는 겉보기 동작을 그대로 두고 구조를 바꾼다. 『클린 코드』 문서는 잘못된 동작까지 지적한다. 그래서 한쪽만 적용하면 문제가 남는다.

『리팩터링』 문서의 수정안만 적용한 코드에 경계 테스트를 돌리면 네 개 중 세 개가 실패한다. 구조를 정리해도 결함은 사라지지 않는다. 대신 고칠 곳이 한곳으로 모여 결함을 고치기 쉬워진다.

---

## 1. 저장소의 JSON 읽기

**위치**: `src/booking/store.ts:26-33`, `src/questionnaire/store.ts:33-40` (중복은 `src/goals/store.ts:12-19`, `src/action-plan/store.ts:21-28`에도 있다)

**합치는 방법**: 읽기는 공용 함수 `readJson`으로 뽑고, 항목 검증은 저장소마다 둔다.

```ts
// src/questionnaire/store.ts
const readAll = (): Record<string, unknown> => {
  const value = readJson(storage, KEY);
  return isRecord(value) ? value : {};
};

const get = (bookingId: string): Questionnaire | undefined => {
  const saved = readAll()[bookingId];
  return isQuestionnaire(saved) ? saved : undefined;
};
```

**합쳐서 얻는 것**: R1의 수정안에는 `value as Record<string, Questionnaire>`라는 근거 없는 타입 단언이 남는다. C2의 검증을 더하면 단언을 지울 수 있다.

**주의**: 깨진 예약을 건너뛰면 예약 개수로 만든 id가 겹칠 수 있다. C2의 `nextId`를 반드시 함께 적용한다.

## 2. `matchRoute`

**위치**: `src/router.ts:23-36`

**합치는 방법**: 규칙 표를 도는 함수는 `parseRoute`로 두고, `matchRoute`는 오류 처리만 맡는다.

```ts
export function matchRoute(pathname: string): Route {
  try {
    return parseRoute(pathname);
  } catch (error) {
    if (error instanceof URIError) return { name: 'search' };
    throw error;
  }
}

function parseRoute(pathname: string): Route {
  for (const { pattern, toRoute } of ROUTES) {
    const match = pattern.exec(pathname);
    if (match) return toRoute(decodeURIComponent(match[1] ?? ''));
  }
  return { name: 'search' };
}
```

**합쳐서 얻는 것**: 디코딩하는 곳이 다섯 곳에서 한 곳으로 준다.

## 3. `main.ts`의 `render`

**위치**: `src/main.ts:23-73`

**합치는 방법**: 화면마다 `show…` 함수로 나누고, 되풀이되는 이동은 이름 붙은 함수 하나로 모은다.

```ts
const toSearch = () => redirect(SEARCH_PATH);

function showBookingComplete(bookingId: string): void {
  const found = findBookingWithMentor(bookingId);
  if (!found) return toSearch();
  mountBookingComplete(root, found.booking, found.mentor);
}
```

**합쳐서 얻는 것**: `redirect('/mentors')` 다섯 번이 `toSearch` 하나로 준다. 주소를 바꿀 때 `src/router.ts`의 `SEARCH_PATH`만 고치면 된다.

## 4. `mountQuestionnaire`

**위치**: `src/pages/questionnaire.ts:24-104`

**합치는 방법**: `input`을 `props`로 바꾼 뒤 `showLocked`와 `showEditable`로 나눈다.

**합쳐서 얻는 것**: 입력칸, `'input'` 이벤트, 화면에 넘긴 값이 한 함수에 있어 `input`이라는 이름이 특히 헷갈린다. 이름부터 바꾸면 함수를 나눌 때 어떤 값을 옮기는지 분명하다.

## 5. `mountMentorSearch`

**위치**: `src/pages/mentor-search.ts:30-135` (주소 문자열은 54줄)

**합치는 방법**: 필터 규칙은 `src/mentors/filter-fields.ts`로 옮기고, 주소는 `SEARCH_PATH`를 가져다 쓴다.

**합쳐서 얻는 것**: 화면 함수에는 그리기와 이벤트 연결만 남는다. 필터 규칙은 `src/mentors/`가, 주소는 `src/router.ts`가 맡는다.

---

## 함께 나온 원칙

같은 줄을 지적하지는 않았지만 두 문서에 되풀이된 원칙이다.

| 원칙 | 『리팩터링』 | 『클린 코드』 | 나온 항목 |
|---|---|---|---|
| 중복을 없앤다 | 3.2 중복 코드 | G5 | R1, R2, R5~R8 · C8, C9 |
| 이름으로 뜻을 드러낸다 | 3.1 기이한 이름 | 2장, N1, N4 | R3 · C6 |
| 조건을 함수로 뽑아 이름을 붙인다 | 10.1 조건문 분해하기 | G28 | R2, R9 · C7 |
| 뜻 있는 값에 이름을 붙인다 | 9.6 매직 리터럴 바꾸기 | G25 | R3 · C8 |
| 테스트가 있어야 고칠 수 있다 | 4장 테스트 구축하기 | 9장 단위 테스트 | R1 · C1~C3, C9 |

## 두 문서가 함께 그대로 두자고 한 것

- **`SaveResult`** (`src/goals/store.ts:7`): 빈 입력과 개수 초과는 예상한 결과이므로 예외로 바꾸지 않는다.
- **길기만 한 함수**: 줄 수만 보고 나누지 않는다. 책임이 섞였을 때 나눈다.

## 작업 순서

구조를 먼저 정리하고 결함을 고친다. 두 가지를 한 커밋에 섞지 않는다.

1. **구조 정리**: R1 → R8 → R2 → R9 → R4 순서로 한다. 기존 테스트가 그대로 통과해야 한다.
2. **이름과 상수**: C6, C8에서 위 5곳에 해당하는 부분을 고친다.
3. **결함 수정**: 경계 테스트를 먼저 쓰고 C1, C2를 고친다.

결함이 급하면 3단계를 먼저 해도 된다. 그때는 저장소마다, 분기마다 고친 뒤 구조를 정리하면서 한곳으로 모은다.

실제로 고치기 전에는 plan.md를 쓰고 확인받는다.
