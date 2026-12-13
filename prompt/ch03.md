# 16 페이지
## 문서 규약
- 기능마다 `intent/[US n-m] 제목/`에 intent.md와 spec.md를 `intent/_template`으로 쓴다.
- intent.md는 페르소나와 스토리보드에 근거가 있는 문장만 쓴다.
- 정해지지 않은 정책은 추측하지 않는다. intent.md의 열린 질문과 spec.md의 [NEEDS CLARIFICATION]에 남기고 구현하지 않는다.
- 인수 조건은 Given · When · Then으로 쓰고 `US-n-m/AC-k` ID를 붙인다.
- 와이어프레임의 화면 요소에 AC 번호를 붙여 spec.md에 연결한다.
## 문장 규칙
- 문장을 끝까지 쓴다. 명사로 끝내지 않는다.
- 대상을 이름으로 쓴다. '해당', '그것'을 쓰지 않는다.
- 끝맺음은 '~한다'로 맞춘다.
## Definition of Done
- 요청이나 이슈에 명시된 인수 조건을 모두 충족하는지 확인한다.
- AC마다 `// AC: US-n-m/AC-k` 주석이 달린 인수 테스트가 있고, 단위 테스트와 함께 실행해 통과한다.
- 최종 응답에 충족한 인수 조건, 실행한 검증 명령, 통과 여부(또는 미실행 사유)를 정리한다.

# 18 페이지
US 1-3 상담 시간 확인과 예약 intent.md와 spec.md를 써줘.
_template에 있는 템플릿 참고해
근거는 persona.png와 storyboard.png 장면 03이야.
정해지지 않은 정책은 추측하지 말고 열린 질문과 [NEEDS CLARIFICATION]에 남기고,
wireframes/의 화면 요소에 AC 번호를 붙여 연결해줘.
장황하게 쓰지 말고 최대한 짧고 간결하게 작성해.
열린 질문은 정말 구현하기 위해서 반드시 필요한 경우에만 넣어.
