import { chrisAvailability, mentorAvailability } from './data/availability';
import { mentors } from './data/mentors';
import { mountBooking } from './pages/booking';
import { mountMentorProfile } from './pages/mentor-profile';
import { mountMentorSearch } from './pages/mentor-search';
import { matchRoute, redirect, startRouter } from './router';

const root = document.querySelector<HTMLElement>('#app')!;

function render(): void {
  const route = matchRoute(location.pathname);
  if (route.name === 'profile' || route.name === 'booking') {
    const mentor = mentors.find((m) => m.name === route.mentorName);
    // 목록에 없는 이름이면 멘토 찾기로 보낸다. (US 1-2 · US 1-3 plan.md 결정)
    if (!mentor) return redirect('/mentors');
    if (route.name === 'profile') return mountMentorProfile(root, mentor);
    return mountBooking(root, mentor, {
      mentorSlots: mentorAvailability[mentor.name] ?? [],
      chrisSlots: chrisAvailability,
      now: new Date(),
    });
  }
  mountMentorSearch(root, mentors);
}

startRouter(render);
