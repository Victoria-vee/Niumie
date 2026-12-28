import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/free-solid-svg-icons';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function WelcomeSection({
  firstName,
  tasksRemaining,
  habitsCompleted,
  totalHabits,
  onQuickAddTask,
}) {
  const greeting = getGreeting();
  const taskLabel = tasksRemaining === 1 ? 'task' : 'tasks';

  let encouragement = 'Take things one steady step at a time.';
  if (tasksRemaining === 0 && habitsCompleted === totalHabits) {
    encouragement = 'Everything planned for today is complete — enjoy the rest of your day.';
  } else if (habitsCompleted >= Math.ceil(totalHabits / 2)) {
    encouragement = 'You are keeping a calm, steady pace today. A little progress goes a long way.';
  }

  return (
    <section
      aria-labelledby="welcome-heading"
      className="rounded-xl border border-border-soft bg-parchment px-5 py-5 sm:px-7 sm:py-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="font-heading text-xs font-medium uppercase tracking-[0.08em] text-dusty-grape">
            Daily overview
          </p>
          <h2
            id="welcome-heading"
            className="mt-1.5 font-heading text-2xl font-semibold tracking-[-0.025em] text-space-indigo sm:text-[1.75rem]"
          >
            {greeting}, {firstName}.
          </h2>
          <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-dusty-grape">
            {encouragement}
          </p>
          <p className="mt-3 text-sm text-space-indigo">
            <span className="font-heading font-medium tabular-nums">
              {tasksRemaining} {taskLabel} remaining
            </span>
            <span className="mx-2 text-lilac-ash" aria-hidden="true">
              ·
            </span>
            <span className="font-heading font-medium tabular-nums">
              {habitsCompleted} of {totalHabits} habits checked in
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={onQuickAddTask}
          className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg bg-space-indigo px-4 py-2.5 font-heading text-sm font-medium text-white transition-colors hover:bg-dusty-grape sm:self-auto cursor-pointer"
        >
          <FontAwesomeIcon icon={faPlus} className="text-xs" aria-hidden="true" />
          <span>Add task</span>
        </button>
      </div>
    </section>
  );
}
