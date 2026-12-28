import { useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faCheck,
  faPlus,
} from '@fortawesome/free-solid-svg-icons';
import { faClock } from '@fortawesome/free-regular-svg-icons';
import {
  formatTimeDisplay,
  getTodayISO,
  isTaskOverdue,
} from '../../utils/taskUtils';

export default function TodaysTasks({
  tasks,
  onToggleTask,
  onAddTask,
  onViewAll,
  addFormOpen,
  onSetAddFormOpen,
}) {
  const [title, setTitle] = useState('');
  const [dueTime, setDueTime] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (addFormOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [addFormOpen]);

  const todayISO = getTodayISO();
  const outstandingTasks = tasks
    .filter((task) => !task.completed && task.dueDate === todayISO)
    .sort((a, b) => (a.dueTime || '23:59').localeCompare(b.dueTime || '23:59'));

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    onAddTask({
      title: trimmed,
      dueDate: todayISO,
      dueTime: dueTime || '',
    });

    setTitle('');
    setDueTime('');
    onSetAddFormOpen(false);
  };

  return (
    <section
      id="todays-tasks"
      aria-labelledby="tasks-heading"
      className="rounded-xl border border-border-soft bg-white"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-soft px-5 py-4 sm:px-6">
        <h2
          id="tasks-heading"
          className="font-heading text-base font-semibold tracking-[-0.015em] text-space-indigo sm:text-[1.0625rem]"
        >
          Today&apos;s Tasks
        </h2>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onSetAddFormOpen(!addFormOpen)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border-soft px-2.5 py-1.5 font-heading text-xs font-medium text-space-indigo transition-colors hover:bg-parchment/70 cursor-pointer"
          >
            <FontAwesomeIcon icon={faPlus} className="text-[0.65rem]" aria-hidden="true" />
            <span>{addFormOpen ? 'Close' : 'New task'}</span>
          </button>

          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-dusty-grape transition-colors hover:text-space-indigo cursor-pointer"
          >
            <span>View all</span>
            <FontAwesomeIcon icon={faArrowRight} className="text-[0.65rem]" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Add task inline form */}
      {addFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="border-b border-border-soft bg-parchment-light px-5 py-4 sm:px-6"
        >
          <div className="flex flex-col gap-3">
            <div>
              <label htmlFor="new-task-title" className="sr-only">
                Task title
              </label>
              <input
                ref={inputRef}
                id="new-task-title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="What would you like to work on?"
                className="w-full rounded-lg border border-border-soft bg-white px-3.5 py-2 text-sm text-space-indigo placeholder:text-lilac-ash focus:border-dusty-grape focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div>
                <label htmlFor="new-task-time" className="sr-only">
                  Due time
                </label>
                <input
                  id="new-task-time"
                  type="time"
                  value={dueTime}
                  onChange={(event) => setDueTime(event.target.value)}
                  className="rounded-lg border border-border-soft bg-white px-2.5 py-1.5 text-xs text-space-indigo focus:border-dusty-grape focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSetAddFormOpen(false)}
                  className="rounded-lg px-3 py-1.5 text-xs text-dusty-grape hover:bg-parchment hover:text-space-indigo cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!title.trim()}
                  className="rounded-lg bg-space-indigo px-3.5 py-1.5 font-heading text-xs font-medium text-white transition-colors hover:bg-dusty-grape disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                >
                  Save task
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Outstanding task list */}
      {outstandingTasks.length === 0 ? (
        <div className="px-6 py-10 text-center">
          <p className="font-heading text-sm font-medium text-space-indigo">
            You&apos;re all caught up for today.
          </p>
          <p className="mt-1 text-xs text-dusty-grape">
            Take a breather, or add a new task when something comes to mind.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-border-soft/70">
          {outstandingTasks.map((task) => {
            const overdue = isTaskOverdue(task, todayISO);
            const timeText = formatTimeDisplay(task.dueTime);

            return (
              <li
                key={task.id}
                className="group flex items-start gap-3.5 px-5 py-3.5 transition-colors hover:bg-parchment-light/70 sm:items-center sm:px-6"
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={false}
                  aria-label={`Mark "${task.title}" as complete`}
                  onClick={() => onToggleTask(task.id)}
                  className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border border-lilac-ash/70 bg-white text-transparent transition-colors hover:border-space-indigo hover:text-lilac-ash/60 sm:mt-0 cursor-pointer"
                >
                  <FontAwesomeIcon icon={faCheck} className="text-[0.65rem]" aria-hidden="true" />
                </button>

                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onToggleTask(task.id)}
                    className="block w-full text-left text-[0.9375rem] leading-snug text-space-indigo transition-colors cursor-pointer"
                  >
                    {task.title}
                  </button>
                  {(overdue || timeText) && (
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs sm:hidden">
                      {overdue && (
                        <span className="text-status-high">Overdue</span>
                      )}
                      {timeText && (
                        <span className="inline-flex items-center gap-1 text-lilac-ash tabular-nums">
                          <FontAwesomeIcon icon={faClock} className="text-[0.68rem]" aria-hidden="true" />
                          <span>{timeText}</span>
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="hidden shrink-0 items-center gap-3 sm:flex">
                  {overdue && (
                    <span className="text-xs text-status-high">Overdue</span>
                  )}
                  {timeText && (
                    <span className="inline-flex items-center gap-1.5 text-xs text-lilac-ash tabular-nums">
                      <FontAwesomeIcon icon={faClock} className="text-[0.7rem]" aria-hidden="true" />
                      <span>{timeText}</span>
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
