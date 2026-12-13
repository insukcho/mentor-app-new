import { mentors } from './data/mentors';

// T1 뼈대: 화면이 열리는지만 확인한다. 멘토 찾기 화면은 T3에서 만든다.
const app = document.querySelector<HTMLElement>('#app')!;
app.innerHTML = `<h1>멘토 찾기</h1><p>멘토 ${mentors.length}명</p>`;
