import { useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBullseye,
  faCheck,
  faEllipsisVertical,
  faFlag,
  faPen,
  faRotateLeft,
  faTag,
  faTrashCan,
} from '@fortawesome/free-solid-svg-icons';
import {
  faBell,
  faCalendar,
  faClock,
} from '@fortawesome/free-regular-svg-icons';
import {
  formatTaskDate,
  formatTimeDisplay,
  getReminderLabel,
  getTaskGoalContext,
  isTaskOverdue,
} from '../../utils/taskUtils';

export default function TaskRow({
  task,
  goals,
  lists,
  onToggleComplete,
  onEdit,
  onDelete,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const overdue = isTaskOverdue(task);
  const list = task.listId
    ? lists.find((item) => item.id === task.listId) ?? null
    : null;
  const goalContext = getTaskGoalContext(task, goals);
  const reminderLabel = task.reminder ? getReminderLabel(task.reminder) : '';

  const hasMeta =
    Boolean(task.dueDate) ||
    Boolean(task.dueTime) ||
    Boolean(reminderLabel) ||
    Boolean(goalContext) ||
    Boolean(list);

  return (
    <li className="px-4 py-3.5 transition-colors hover:bg-parchment-light/60 sm:px-5">
      <div className="flex items-start gap-3">
        <button
          type="button"
          role="checkbox"
          aria-checked={task.completed}
          aria-label={
            task.completed
              ? `Reopen "${task.title}"`
              : `Mark "${task.title}" as complete`
          }
          onClick={() => onToggleComplete(task.id)}
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border transition-colors cursor-pointer ${
            task.completed
              ? 'border-space-indigo bg-space-indigo text-white hover:bg-dusty-grape hover:border-dusty-grape'
              : 'border-lilac-ash/75 bg-white text-transparent hover:border-space-indigo hover:text-lilac-ash/50'
          }`}
        >
          <FontAwesomeIcon
            icon={faCheck}
            className="text-[0.65rem]"
            aria-hidden="true"
          />
        </button>

        <div className="min-w-0 flex-1">
          <p
            className={`text-[0.9375rem] leading-snug ${
              task.completed
                ? 'text-lilac-ash line-through'
                : 'text-space-indigo'
            }`}
          >
            {task.title}
          </p>

          {task.description && (
            <p
              className={`mt-0.5 text-xs leading-relaxed ${
                task.completed ? 'text-lilac-ash/80' : 'text-dusty-grape'
              }`}
            >
              {task.description}
            </p>
          )}

          {hasMeta && (
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
              {task.dueDate && (
                <span
                  className={`inline-flex items-center gap-1.5 tabular-nums ${
                    task.completed
                      ? 'text-lilac-ash'
                      : overdue
                        ? 'text-status-high'
                        : 'text-dusty-grape'
                  }`}
                >
                  <FontAwesomeIcon
                    icon={faCalendar}
                    className="text-[0.68rem]"
                    aria-hidden="true"
                  />
                  <span>
                    {formatTaskDate(task.dueDate)}
                    {overdue ? ' · Overdue' : ''}
                  </span>
                </span>
              )}

              {task.dueTime && (
                <span
                  className={`inline-flex items-center gap-1 tabular-nums ${
                    overdue ? 'text-status-high/90' : 'text-lilac-ash'
                  }`}
                >
                  <FontAwesomeIcon
                    icon={faClock}
                    className="text-[0.68rem]"
                    aria-hidden="true"
                  />
                  <span>{formatTimeDisplay(task.dueTime)}</span>
                </span>
              )}

              {!task.completed && reminderLabel && (
                <span
                  className="inline-flex items-center gap-1 text-lilac-ash"
                  title={`Reminder: ${reminderLabel}`}
                >
                  <FontAwesomeIcon
                    icon={faBell}
                    className="text-[0.68rem]"
                    aria-hidden="true"
                  />
                  <span className="sr-only">Reminder: </span>
                  <span>{reminderLabel}</span>
                </span>
              )}

              {goalContext && (
                <span
                  className={`inline-flex max-w-full items-center gap-1.5 rounded px-2 py-0.5 ${
                    task.completed
                      ? 'bg-parchment-light text-lilac-ash'
                      : 'bg-parchment/70 text-dusty-grape'
                  }`}
                >
                  <FontAwesomeIcon
                    icon={goalContext.milestoneTitle ? faFlag : faBullseye}
                    className={`shrink-0 text-[0.62rem] ${
                      task.completed ? 'text-lilac-ash' : 'text-space-indigo/70'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {goalContext.goalTitle}
                    {goalContext.milestoneTitle
                      ? ` · ${goalContext.milestoneTitle}`
                      : ''}
                  </span>
                </span>
              )}

              {list && (
                <span className="inline-flex items-center gap-1 rounded border border-border-soft bg-white px-2 py-0.5 text-lilac-ash">
                  <FontAwesomeIcon
                    icon={faTag}
                    className="text-[0.6rem]"
                    aria-hidden="true"
                  />
                  <span>{list.name}</span>
                </span>
              )}
            </div>
          )}
        </div>

        {/* More-options menu */}
        <div className="relative shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={`More options for "${task.title}"`}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-lilac-ash transition-colors hover:bg-parchment hover:text-space-indigo cursor-pointer"
          >
            <FontAwesomeIcon icon={faEllipsisVertical} className="text-xs" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 z-20 mt-1 w-36 rounded-lg border border-border-soft bg-white p-1 shadow-[0_8px_24px_rgba(34,34,59,0.08)]"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onEdit(task);
                }}
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-dusty-grape hover:bg-parchment/70 hover:text-space-indigo cursor-pointer"
              >
                <FontAwesomeIcon icon={faPen} className="w-3 text-lilac-ash" />
                <span>Edit</span>
              </button>
              {task.completed && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onToggleComplete(task.id);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-dusty-grape hover:bg-parchment/70 hover:text-space-indigo cursor-pointer"
                >
                  <FontAwesomeIcon
                    icon={faRotateLeft}
                    className="w-3 text-lilac-ash"
                  />
                  <span>Reopen</span>
                </button>
              )}
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  setConfirmingDelete(true);
                }}
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-status-high hover:bg-parchment-light cursor-pointer"
              >
                <FontAwesomeIcon icon={faTrashCan} className="w-3" />
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Inline delete confirmation */}
      {confirmingDelete && (
        <div className="mt-3 ml-8 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-almond-silk/70 bg-parchment-light px-3 py-2">
          <p className="text-xs text-dusty-grape">
            Delete this task? This cannot be undone.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              className="rounded-md px-2.5 py-1 text-xs text-dusty-grape hover:bg-parchment cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmingDelete(false);
                onDelete(task.id);
              }}
              className="rounded-md bg-status-high px-2.5 py-1 font-heading text-xs font-medium text-white cursor-pointer"
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
