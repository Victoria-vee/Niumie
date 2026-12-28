import { useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';
import {
  REMINDER_OPTIONS,
  getMilestonesForGoal,
  getTodayISO,
} from '../../utils/taskUtils';

export default function TaskFormModal({
  isOpen,
  initialTask,
  defaultDueDate,
  defaultListId,
  goals,
  lists,
  onClose,
  onSave,
  onOpenManageLists,
  disableEscape = false,
}) {
  const isEditing = Boolean(initialTask);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [goalId, setGoalId] = useState('');
  const [milestoneId, setMilestoneId] = useState('');
  const [listId, setListId] = useState('');
  const [reminder, setReminder] = useState('');
  const [titleError, setTitleError] = useState('');

  const titleInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    if (initialTask) {
      setTitle(initialTask.title ?? '');
      setDescription(initialTask.description ?? '');
      setDueDate(initialTask.dueDate ?? '');
      setDueTime(initialTask.dueTime ?? '');
      setGoalId(initialTask.goalId ?? '');
      setMilestoneId(initialTask.milestoneId ?? '');
      setListId(initialTask.listId ?? '');
      setReminder(initialTask.reminder ?? '');
    } else {
      setTitle('');
      setDescription('');
      setDueDate(defaultDueDate ?? getTodayISO());
      setDueTime('');
      setGoalId('');
      setMilestoneId('');
      setListId(defaultListId ?? '');
      setReminder('');
    }
    setTitleError('');

    const timer = setTimeout(() => {
      titleInputRef.current?.focus();
    }, 30);
    return () => clearTimeout(timer);
  }, [isOpen, initialTask, defaultDueDate, defaultListId]);

  useEffect(() => {
    if (!isOpen || disableEscape) return undefined;
    const handleEscape = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, disableEscape, onClose]);

  if (!isOpen) return null;

  const activeGoals = goals.filter(
    (goal) => goal.status === 'active' || goal.id === goalId
  );
  const selectedGoal = goals.find((goal) => goal.id === goalId) ?? null;
  const availableMilestones = getMilestonesForGoal(selectedGoal);

  const handleGoalChange = (nextGoalId) => {
    setGoalId(nextGoalId);
    setMilestoneId('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setTitleError('Please enter a task title.');
      titleInputRef.current?.focus();
      return;
    }

    onSave({
      id: initialTask?.id ?? `task-${Date.now()}`,
      title: trimmedTitle,
      description: description.trim(),
      dueDate: dueDate || '',
      dueTime: dueTime || '',
      goalId: goalId || null,
      milestoneId: goalId && milestoneId ? milestoneId : null,
      listId: listId || null,
      reminder: reminder || '',
      completed: initialTask?.completed ?? false,
      completedAt: initialTask?.completedAt ?? null,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div
        className="fixed inset-0 bg-space-indigo/35"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-border-soft bg-white shadow-[0_16px_48px_rgba(34,34,59,0.16)]">
        <div className="flex items-center justify-between border-b border-border-soft px-6 py-4">
          <h2
            id="task-modal-title"
            className="font-heading text-lg font-semibold tracking-[-0.02em] text-space-indigo"
          >
            {isEditing ? 'Edit task' : 'Add task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close task form"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-dusty-grape hover:bg-parchment hover:text-space-indigo cursor-pointer"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {/* Required title */}
          <div>
            <label
              htmlFor="task-title-input"
              className="mb-1 block text-xs font-medium text-dusty-grape"
            >
              Task title <span className="text-status-high">*</span>
            </label>
            <input
              ref={titleInputRef}
              id="task-title-input"
              type="text"
              required
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                if (titleError) setTitleError('');
              }}
              aria-invalid={Boolean(titleError)}
              aria-describedby={titleError ? 'task-title-error' : undefined}
              placeholder="What needs to be done?"
              className={`w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-space-indigo placeholder:text-lilac-ash focus:outline-none ${
                titleError
                  ? 'border-status-high focus:border-status-high'
                  : 'border-border-soft focus:border-dusty-grape'
              }`}
            />
            {titleError && (
              <p id="task-title-error" className="mt-1 text-xs text-status-high">
                {titleError}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="task-description-input"
              className="mb-1 block text-xs font-medium text-dusty-grape"
            >
              Description or notes{' '}
              <span className="font-normal text-lilac-ash">(optional)</span>
            </label>
            <textarea
              id="task-description-input"
              rows={2}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Add helpful context or details..."
              className="w-full resize-none rounded-lg border border-border-soft bg-white px-3.5 py-2 text-sm text-space-indigo placeholder:text-lilac-ash focus:border-dusty-grape focus:outline-none"
            />
          </div>

          {/* Due date & time */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="task-due-date"
                className="mb-1 block text-xs font-medium text-dusty-grape"
              >
                Due date{' '}
                <span className="font-normal text-lilac-ash">(optional)</span>
              </label>
              <input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                className="w-full rounded-lg border border-border-soft bg-white px-3 py-2 text-sm text-space-indigo focus:border-dusty-grape focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="task-due-time"
                className="mb-1 block text-xs font-medium text-dusty-grape"
              >
                Time{' '}
                <span className="font-normal text-lilac-ash">(optional)</span>
              </label>
              <input
                id="task-due-time"
                type="time"
                value={dueTime}
                onChange={(event) => setDueTime(event.target.value)}
                className="w-full rounded-lg border border-border-soft bg-white px-3 py-2 text-sm text-space-indigo focus:border-dusty-grape focus:outline-none"
              />
            </div>
          </div>

          {/* List & reminder */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <div className="mb-1 flex items-center justify-between gap-2">
                <label
                  htmlFor="task-list-select"
                  className="block text-xs font-medium text-dusty-grape"
                >
                  Custom list{' '}
                  <span className="font-normal text-lilac-ash">(optional)</span>
                </label>
                {onOpenManageLists && (
                  <button
                    type="button"
                    onClick={onOpenManageLists}
                    className="text-xs text-dusty-grape underline underline-offset-2 hover:text-space-indigo cursor-pointer"
                  >
                    Manage
                  </button>
                )}
              </div>
              <select
                id="task-list-select"
                value={listId}
                onChange={(event) => setListId(event.target.value)}
                className="w-full rounded-lg border border-border-soft bg-white px-3 py-2 text-sm text-space-indigo focus:border-dusty-grape focus:outline-none"
              >
                <option value="">No list</option>
                {lists.map((list) => (
                  <option key={list.id} value={list.id}>
                    {list.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="task-reminder-select"
                className="mb-1 block text-xs font-medium text-dusty-grape"
              >
                Reminder{' '}
                <span className="font-normal text-lilac-ash">(optional)</span>
              </label>
              <select
                id="task-reminder-select"
                value={reminder}
                onChange={(event) => setReminder(event.target.value)}
                className="w-full rounded-lg border border-border-soft bg-white px-3 py-2 text-sm text-space-indigo focus:border-dusty-grape focus:outline-none"
              >
                {REMINDER_OPTIONS.map((option) => (
                  <option key={option.id || 'none'} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Linked goal & milestone */}
          <div className="space-y-3 rounded-lg border border-border-soft bg-parchment-light/70 p-3.5">
            <div>
              <label
                htmlFor="task-goal-select"
                className="mb-1 block text-xs font-medium text-dusty-grape"
              >
                Link to a goal{' '}
                <span className="font-normal text-lilac-ash">(optional)</span>
              </label>
              <select
                id="task-goal-select"
                value={goalId}
                onChange={(event) => handleGoalChange(event.target.value)}
                className="w-full rounded-lg border border-border-soft bg-white px-3 py-2 text-sm text-space-indigo focus:border-dusty-grape focus:outline-none"
              >
                <option value="">Independent task (no linked goal)</option>
                {activeGoals.map((goal) => (
                  <option key={goal.id} value={goal.id}>
                    {goal.title}
                  </option>
                ))}
              </select>
            </div>

            {goalId && (
              <div>
                <label
                  htmlFor="task-milestone-select"
                  className="mb-1 block text-xs font-medium text-dusty-grape"
                >
                  Milestone{' '}
                  <span className="font-normal text-lilac-ash">(optional)</span>
                </label>
                {availableMilestones.length === 0 ? (
                  <p className="text-xs text-lilac-ash">
                    This goal has no milestones yet — the task will link directly to the goal.
                  </p>
                ) : (
                  <select
                    id="task-milestone-select"
                    value={milestoneId}
                    onChange={(event) => setMilestoneId(event.target.value)}
                    className="w-full rounded-lg border border-border-soft bg-white px-3 py-2 text-sm text-space-indigo focus:border-dusty-grape focus:outline-none"
                  >
                    <option value="">No specific milestone</option>
                    {availableMilestones.map((ms) => (
                      <option key={ms.id} value={ms.id}>
                        {ms.checkpointTitle}: {ms.title}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-border-soft pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm text-dusty-grape hover:bg-parchment hover:text-space-indigo cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-space-indigo px-4 py-2 font-heading text-sm font-medium text-white transition-colors hover:bg-dusty-grape cursor-pointer"
            >
              {isEditing ? 'Save changes' : 'Add task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
