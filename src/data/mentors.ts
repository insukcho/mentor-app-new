// mock-data-dev.md "1. 멘토"를 그대로 옮긴다.
// 기존 필드(name · title · bigTech · years · country · utc)의 값과 순서를 바꾸지 않는다.

export type Career = { company: string; role: string; years: number };

export type Mentor = {
  name: string;
  title: string;
  bigTech: boolean;
  years: number;
  /** ISO 3166-1 alpha-2 국가 코드 */
  country: string;
  /** UTC 오프셋(시간) */
  utc: number;
  specialties: string[];
  career: Career[];
};

/** 크리스의 시간대(서울, UTC+9) */
export const CHRIS_UTC = 9;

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
