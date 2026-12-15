import { mentors } from './data/mentors';
import { mountMentorProfile } from './pages/mentor-profile';
import { mountMentorSearch } from './pages/mentor-search';
import { matchRoute, redirect, startRouter } from './router';

const root = document.querySelector<HTMLElement>('#app')!;

function render(): void {
  const route = matchRoute(location.pathname);
  if (route.name === 'profile') {
    const mentor = mentors.find((m) => m.name === route.mentorName);
    // 목록에 없는 이름이면 멘토 찾기로 보낸다. (US 1-2 plan.md 결정)
    if (!mentor) return redirect('/mentors');
    return mountMentorProfile(root, mentor);
  }
  mountMentorSearch(root, mentors);
}

startRouter(render);
