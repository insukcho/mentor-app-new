import { mentors } from './data/mentors';
import { mountMentorSearch } from './pages/mentor-search';

mountMentorSearch(document.querySelector<HTMLElement>('#app')!, mentors);
