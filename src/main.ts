import { createActionPlanStore } from './action-plan/store';
import { remainingToday } from './action-plan/today';
import { chrisAvailability, mentorSlotsOf } from './data/availability';
import { mentors } from './data/mentors';
import { sessions } from './data/sessions';
import { sessionRound } from './booking/round';
import { createBookingStore } from './booking/store';
import { createGoalStore } from './goals/store';
import { mountBooking } from './pages/booking';
import { mountBookingComplete } from './pages/booking-complete';
import { mountHome } from './pages/home';
import { mountMentorProfile } from './pages/mentor-profile';
import { mountMentorSearch } from './pages/mentor-search';
import { mountQuestionnaire } from './pages/questionnaire';
import { mountReminders } from './pages/reminders';
import { mountRetro } from './pages/retro';
import { mountSessionGoals } from './pages/session-goals';
import { createQuestionnaireStore } from './questionnaire/store';
import { mountReminderBanner, reminderText } from './reminder/banner';
import { mountBrowserNotification, notificationPermission, requestNotificationPermission } from './reminder/browser-notification';
import { createReminderScheduler } from './reminder/scheduler';
import { createReminderStore } from './reminder/store';
import { readEndedPlan } from './retro/ended-plan';
import { createRetroStore } from './retro/store';
import { bookingCompletePath, matchRoute, navigate, redirect, startRouter, toPath } from './router';

const root = document.querySelector<HTMLElement>('#app')!;
const bookings = createBookingStore(localStorage);
const questionnaires = createQuestionnaireStore(localStorage);
const actionPlans = createActionPlanStore(localStorage);
const goals = createGoalStore(localStorage);
const reminders = createReminderStore(localStorage);
const retros = createRetroStore(localStorage);
const reminderState = () => ({ settings: reminders.get(), checkedOn: reminders.checkedOn() });
const remainingGoals = (now: Date) => remainingToday(actionPlans.get(), now);

function render(): void {
  const route = matchRoute(toPath(location.pathname) ?? '/');
  if (route.name === 'profile' || route.name === 'booking') {
    const mentor = mentors.find((m) => m.name === route.mentorName);
    // 목록에 없는 이름이면 멘토 찾기로 보낸다. (US 1-2 · US 1-3 plan.md 결정)
    if (!mentor) return redirect('/mentors');
    if (route.name === 'profile') return mountMentorProfile(root, mentor);
    return mountBooking(root, mentor, {
      mentorSlots: mentorSlotsOf(mentor.name),
      chrisSlots: chrisAvailability,
      now: new Date(),
      onRequest: (request) => navigate(bookingCompletePath(bookings.request(request).id)),
    });
  }
  if (route.name === 'bookingComplete') {
    const booking = bookings.get(route.bookingId);
    const mentor = booking && mentors.find((m) => m.name === booking.mentor);
    // 저장되지 않은 예약이면 멘토 찾기로 보낸다. (US 1-3 plan.md 결정)
    if (!booking || !mentor) return redirect('/mentors');
    return mountBookingComplete(root, booking, mentor);
  }
  if (route.name === 'questionnaire') {
    const booking = bookings.get(route.bookingId);
    const mentor = booking && mentors.find((m) => m.name === booking.mentor);
    // 저장되지 않은 예약이면 멘토 찾기로 보낸다. (US 1-4 plan.md 결정)
    if (!booking || !mentor) return redirect('/mentors');
    const retro = retros.sharedWith(mentor.name);
    return mountQuestionnaire(root, booking, mentor, {
      previous: retro && { retro, round: sessionRound(sessions, mentor.name) },
      saved: questionnaires.get(booking.id),
      now: new Date(),
      onSave: (draft) => questionnaires.save(booking.id, draft, new Date()),
      onShare: (draft) => questionnaires.share(booking.id, draft, new Date()),
    });
  }
  if (route.name === 'home') {
    const plan = actionPlans.get();
    // 저장된 액션 플랜이 없으면 멘토 찾기로 보낸다. (US 2-2 plan.md 결정)
    if (!plan) return redirect('/mentors');
    return mountHome(root, plan, {
      retroAvailable: Boolean(readEndedPlan(localStorage, new Date())),
      now: () => new Date(),
      onToggleDone: (id) => actionPlans.toggleDone(id),
      onMoveToToday: (id) => actionPlans.moveToToday(id),
    });
  }
  if (route.name === 'retro') {
    const endedPlan = readEndedPlan(localStorage, new Date());
    // 끝난 액션 플랜이 없으면 홈으로 보낸다. (US-2-4/AC-6)
    if (!endedPlan) return redirect('/home');
    return mountRetro(root, endedPlan, {
      saved: retros.get(endedPlan),
      onSave: (draft) => retros.save(endedPlan, draft, new Date()),
      onShare: (draft) => retros.share(endedPlan, draft, new Date()),
    });
  }
  if (route.name === 'reminders') {
    return mountReminders(root, {
      state: reminderState,
      now: () => new Date(),
      remaining: remainingGoals,
      onChange: (settings) => reminders.save(settings, new Date()),
      permission: notificationPermission,
      onEnableNotification: requestNotificationPermission,
    });
  }
  if (route.name === 'sessionGoals') {
    const session = sessions.find((s) => s.id === route.sessionId);
    // 없는 세션이면 멘토 찾기로 보낸다. (US 2-1 plan.md 결정)
    if (!session) return redirect('/mentors');
    return mountSessionGoals(root, session, {
      goals: () => goals.get(session.id),
      onAdd: (text) => goals.add(session.id, text),
      onUpdate: (index, text) => goals.update(session.id, index, text),
    });
  }
  mountMentorSearch(root, mentors);
}

startRouter(render);

const reminderScheduler = createReminderScheduler({ state: reminderState, onChecked: (date) => reminders.markChecked(date) });
/** 알림 배너와 브라우저 알림 중 어느 쪽을 탭해도 둘 다 닫고 홈을 연다. (US-2-3/AC-14) */
const openFromReminder = () => {
  reminderBanner.close();
  browserNotification.close();
  navigate('/home');
};
const reminderBanner = mountReminderBanner(document.querySelector<HTMLElement>('#reminder')!, {
  subscribe: (listener) => reminderScheduler.subscribe(listener),
  remaining: remainingGoals,
  onOpen: openFromReminder,
});
const browserNotification = mountBrowserNotification({
  subscribe: (listener) => reminderScheduler.subscribe(listener),
  remaining: remainingGoals,
  text: reminderText,
  onOpen: openFromReminder,
});
reminderScheduler.start();
