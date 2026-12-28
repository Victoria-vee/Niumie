export function toLocalISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayISO() {
  return toLocalISODate(new Date());
}

export function offsetDateISO(daysFromToday) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + daysFromToday);
  return toLocalISODate(date);
}

export function offsetTimestampISO(daysFromToday, hours = 10, minutes = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

export const REMINDER_OPTIONS = [
  { id: '', label: 'No reminder' },
  { id: 'at_time', label: 'At due time' },
  { id: '15m_before', label: '15 minutes before' },
  { id: '1h_before', label: '1 hour before' },
  { id: 'morning_of', label: 'Morning of (9:00 AM)' },
];

export function getReminderLabel(reminderId) {
  return (
    REMINDER_OPTIONS.find((option) => option.id === reminderId)?.label ?? ''
  );
}

export function formatTimeDisplay(timeValue) {
  if (!timeValue) return '';
  if (!/^\d{1,2}:\d{2}$/.test(timeValue)) return timeValue;
  const [hourStr, minStr] = timeValue.split(':');
  const hours = Number(hourStr);
  const minutes = Number(minStr);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return timeValue;
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHour}:${String(minutes).padStart(2, '0')} ${period}`;
}

export function formatTaskDate(isoDate) {
  if (!isoDate) return '';
  const today = getTodayISO();
  const tomorrow = offsetDateISO(1);
  const yesterday = offsetDateISO(-1);

  if (isoDate === today) return 'Today';
  if (isoDate === tomorrow) return 'Tomorrow';
  if (isoDate === yesterday) return 'Yesterday';

  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;

  const sameYear = parsed.getFullYear() === new Date().getFullYear();
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    ...(sameYear ? {} : { year: 'numeric' }),
  }).format(parsed);
}

export function isTaskOverdue(task, todayISO = getTodayISO()) {
  if (!task || task.completed || !task.dueDate) return false;
  return task.dueDate < todayISO;
}

export function formatCompletedAt(isoTimestamp) {
  if (!isoTimestamp) return 'Completed';
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return 'Completed';

  const dateISO = toLocalISODate(parsed);
  const today = getTodayISO();
  const yesterday = offsetDateISO(-1);
  const timeText = new Intl.DateTimeFormat('en-GB', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(parsed);

  if (dateISO === today) return `Completed today at ${timeText}`;
  if (dateISO === yesterday) return `Completed yesterday at ${timeText}`;

  const dateText = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
  }).format(parsed);
  return `Completed ${dateText}`;
}

export function getUpcomingBucket(isoDate) {
  const tomorrow = offsetDateISO(1);
  const endOfWeek = offsetDateISO(7);
  const endOfNextWeek = offsetDateISO(14);

  if (isoDate === tomorrow) return 'Tomorrow';
  if (isoDate <= endOfWeek) return 'Next 7 days';
  if (isoDate <= endOfNextWeek) return 'Following week';
  return 'Later';
}

export function getMilestonesForGoal(goal) {
  if (!goal) return [];
  return (goal.checkpoints ?? []).flatMap((cp) =>
    (cp.milestones ?? []).map((ms) => ({
      id: ms.id,
      title: ms.title,
      checkpointTitle: cp.title,
    }))
  );
}

export function getTaskGoalContext(task, goals) {
  if (!task?.goalId) return null;
  const goal = goals.find((item) => item.id === task.goalId);
  if (!goal) return null;

  let milestoneTitle = null;
  if (task.milestoneId) {
    const match = getMilestonesForGoal(goal).find(
      (ms) => ms.id === task.milestoneId
    );
    milestoneTitle = match?.title ?? null;
  }

  return {
    goalTitle: goal.title,
    milestoneTitle,
  };
}
