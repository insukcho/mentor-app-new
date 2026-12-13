# 개발용 목 데이터

> 강의용 [mock-data.md](mock-data.md)의 멘토 9명에 항목을 더한 개발용 데이터다.
> 강의용 파일은 Chapter 09 11페이지에 그대로 나오므로 바꾸지 않는다. 이 파일은 강의 슬라이드에 나오지 않는다.

## 규칙
- 기존 필드(`name` · `title` · `bigTech` · `years` · `country` · `utc`)의 값과 순서는 강의용과 같다. 그래서 US 1-1의 기대 결과(Mina, Hana)와 시차 계산이 바뀌지 않는다.
- 더한 항목은 기존 필드 뒤에 붙인다. `career`의 연수 합은 `years`와 같다(경력 이력이 없는 경우를 보이려고 일부러 비운 Dae만 예외).
- 시각은 모두 크리스의 현지 시간(서울, `+09:00`)으로 적는다. 저장·비교는 UTC로 한다(US 2-3 합의 사항 3).
- 날짜·상태가 걸린 데이터는 스토리별 fixture로 나눈다. 인수 테스트는 fixture마다 적힌 `now`로 시계를 고정한다.

## 1. 멘토 (공통)
```ts
export type Career = { company: string; role: string; years: number };

export const mentors: Mentor[] = [
  { name: 'Alex', title: '스태프 엔지니어',        bigTech: true,  years: 12, country: 'JP', utc: +9,
    specialties: ['대규모 분산 시스템', '기술 리더십'],
    career: [{ company: '빅테크 D사', role: '스태프 엔지니어', years: 7 }, { company: '게임 E사', role: '서버 엔지니어', years: 5 }] },
  { name: 'Mina', title: '시니어 백엔드 엔지니어', bigTech: true,  years: 10, country: 'KR', utc: +6,
    specialties: ['백엔드 아키텍처', '시스템 설계', '주니어 커리어 설계'],
    career: [{ company: '빅테크 A사', role: '시니어 백엔드 엔지니어', years: 4 }, { company: '핀테크 B사', role: '백엔드 엔지니어', years: 6 }] },
  { name: 'Jin',  title: '데이터 엔지니어',        bigTech: true,  years: 12, country: 'KR', utc: +5,
    specialties: [],                                  // US 1-2 AC-2 · 전문 분야 없음
    career: [{ company: '빅테크 C사', role: '데이터 엔지니어', years: 12 }] },
  { name: 'Sora', title: '프로덕트 매니저',        bigTech: false, years: 11, country: 'FR', utc: +1,
    specialties: ['제품 전략', '개발자 협업'],
    career: [{ company: '커머스 F사', role: '프로덕트 매니저', years: 11 }] },
  { name: 'Hana', title: '테크 리드',              bigTech: true,  years: 15, country: 'KR', utc: +9,
    specialties: ['팀 리딩', '코드 리뷰 문화', '백엔드 아키텍처'],
    career: [{ company: '빅테크 A사', role: '테크 리드', years: 8 }, { company: '포털 G사', role: '백엔드 엔지니어', years: 7 }] },
  { name: 'Dae',  title: '프론트엔드 엔지니어',    bigTech: false, years: 6,  country: 'BR', utc: -3,
    specialties: ['React', '웹 성능'],
    career: [] },                                     // 개발용 AC · 경력 이력 없음
  { name: 'Yuna', title: 'QA 엔지니어',            bigTech: false, years: 5,  country: 'IN', utc: +5,
    specialties: ['테스트 자동화'],
    career: [{ company: 'SaaS H사', role: 'QA 엔지니어', years: 5 }] },
  { name: 'Sam',  title: '모바일 엔지니어',        bigTech: false, years: 8,  country: 'US', utc: -5,
    specialties: ['iOS', '모바일 아키텍처'],
    career: [{ company: '스타트업 I사', role: '모바일 엔지니어', years: 8 }] },
  { name: 'Leo',  title: 'DevOps 엔지니어',        bigTech: false, years: 9,  country: 'NZ', utc: +12,
    specialties: ['CI/CD', '클라우드 인프라'],
    career: [{ company: '클라우드 J사', role: 'DevOps 엔지니어', years: 9 }] },
];
```

## 2. 스토리별 fixture

### US 1-3 · 가능한 시간
```ts
// now: 2026-12-06T10:00+09:00 (일)
export const availability = {
  Mina:  ['2026-12-08T19:00+09:00', '2026-12-09T20:00+09:00', '2026-12-10T18:30+09:00', '2026-12-11T21:00+09:00'],
  chris: ['2026-12-08T19:00+09:00', '2026-12-09T20:00+09:00', '2026-12-10T18:30+09:00'],   // 금요일 불가
};
// AC-1 기대: 화 19:00 · 수 20:00 · 목 18:30 (3개). 금 21:00은 보이지 않는다.
// AC-3: 화 19:00 · 온라인으로 요청 → { id: 'b-201', mentor: 'Mina', at: '2026-12-08T19:00+09:00', mode: 'online', status: 'PENDING' }
// AC-4: 맞는 시간이 없는 멘토
export const availabilityNoMatch = {
  Hana:  ['2026-12-11T21:00+09:00', '2026-12-12T10:00+09:00'],   // 금 · 토
  chris: ['2026-12-08T19:00+09:00', '2026-12-09T20:00+09:00', '2026-12-10T18:30+09:00'],
};
```

### US 1-4 · 사전 질문지 (다음 릴리즈)
```ts
export const booking = { id: 'b-201', mentor: 'Mina', at: '2026-12-08T19:00+09:00', mode: 'online', status: 'CONFIRMED' };   // 멘토 승인은 범위 밖이라 CONFIRMED로 바로 넣는다
// AC-1 now: 2026-12-07T19:00+09:00 (24시간 전) · AC-2 now: 2026-12-08T17:30+09:00 (1시간 30분 전)
// 경계 now: 2026-12-08T17:00+09:00 (정확히 2시간 전 → 잠김)
export const questionnaire = {
  bookingId: 'b-201',
  role: '빅테크 2년차 백엔드 · Java, Spring, AWS',
  concern: '시니어 백엔드로 가려면 지금 무엇에 집중해야 할지 모르겠어요.',
  questions: ['시스템 설계는 어떻게 공부하셨나요?', '2년차에 꼭 해 봐야 할 경험은 무엇인가요?'],
};
```

### US 2-1 · 실행 목표 기록
```ts
export const session = { id: 's-101', mentor: 'Mina', at: '2026-11-03T19:00+09:00', mode: 'online', status: 'COMPLETED' };
// AC-1: 목표 '이력서 프로젝트 3개 정리' 저장 · AC-2 now: 다음 날 · AC-4: '이력서 프로젝트 2개 정리'로 편집
// AC-5: 아래 3개가 저장된 상태에서 네 번째 저장 시도 → 거부
export const sessionGoalsFull = ['이력서 프로젝트 3개 정리', '시스템 설계 책 1장씩 읽기', '사내 코드 리뷰 리드 참여'];
```

### US 2-2 · 오늘의 목표
```ts
// now: 2026-12-07T08:00+09:00 (월)
export const actionPlan = {
  mentor: 'Mina',
  goals: [
    { id: 'g1', text: '주 1회 아키텍처 문서 작성', done: true,  today: false },
    { id: 'g2', text: '사내 코드 리뷰 리드 참여',   done: false, today: true  },   // 멘티가 고른 오늘의 목표 · AC-1에서 탭
    { id: 'g3', text: '시스템 설계 책 1장씩 읽기',  done: false, today: false },   // AC-3에서 [오늘로] 탭
    { id: 'g4', text: '이력서 프로젝트 3개 정리',   done: false, today: false },
  ],
};
// AC-1: 25% → g2 탭 → 50%
```

### US 2-3 · 알림
```ts
export const reminderSetting = { days: ['MON', 'WED', 'FRI'], time: '08:30', timezone: 'Asia/Seoul' };
// AC-1: 월 2026-12-07 08:30 KST = 2026-12-06T23:30Z 에 발송, 미완료 목표 = US 2-2 fixture의 g2~g4 중 today 기준
// AC-2: 모든 오늘의 목표 done → 발송 없음 · 화 2026-12-08 08:30 → 설정 요일 아님, 발송 없음
// 기본값(설정 없음): 평일 08:30
```

### US 2-4 · 성장 회고 (다음 릴리즈)
```ts
// 액션 플랜은 US 2-2와 별개(이미 끝난 플랜)
export const endedPlan = {
  mentor: 'Mina', endedAt: '2026-11-30T23:59+09:00',
  goals: 5, done: 4,                    // 최종 달성률 80%
};
export const retro = {
  rate: 80,
  beforeAfter: '설계 문서를 먼저 쓰고 리뷰를 받으니, 코드 리뷰에서 되돌아오는 일이 줄었어요.',
  satisfaction: 5,
  message: '덕분에 방향이 잡혔어요. 다음엔 시스템 설계 면접을 여쭤보고 싶어요.',
};
// AC-2: Mina 2회차 예약(US 1-4의 b-201) 질문지 화면에 불러오기 옵션 · Hana 예약에는 없음
```

## 3. AC와 데이터 연결
| 스토리 · AC | 쓰는 데이터 |
| :-- | :-- |
| 1-1 AC-1~3 | `mentors` 기존 필드 (강의용과 같음) |
| 1-2 AC-1 | Mina의 `specialties` · `career` |
| 1-2 AC-2 | Jin의 `specialties: []` |
| 1-2 개발용 AC (경력 없음) | Dae의 `career: []` |
| 1-3 AC-1 · AC-3 | `availability` (AC-3 결과 `status: 'PENDING'`) |
| 1-3 AC-4 | `availabilityNoMatch` |
| 1-4 AC-1 · AC-2 · 경계 | `booking` · `questionnaire` · fixture의 `now` |
| 2-1 AC-1~5 | `session` · `sessionGoalsFull` |
| 2-2 AC-1 · 완료 취소 | `actionPlan` |
| 2-3 AC-1 · AC-2 · 요일 | `reminderSetting` + `actionPlan` |
| 2-4 AC-1 · AC-2 | `endedPlan` · `retro` · `booking` |
