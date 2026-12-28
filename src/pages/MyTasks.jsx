import { useEffect, useMemo, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheck,
  faFilter,
  faMagnifyingGlass,
  faPlus,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import TaskRow from '../components/tasks/TaskRow';
import TaskFormModal from '../components/tasks/TaskFormModal';
import ListManagerModal from '../components/tasks/ListManagerModal';
import { getTodayISO, toLocalISODate } from '../utils/taskUtils';

function isCompletedToday(task, todayISO) {
  if (!task.completed) return false;
  if (task.completedAt) {
    const parsed = new Date(task.completedAt);
    if (!Number.isNaN(parsed.getTime())) {
      return toLocalISODate(parsed) === todayISO;
    }
  }
  return task.dueDate === todayISO;
}

const VIEW_TABS = [
  { id: 'today', label: 'Today' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'remaining', label: 'Remaining Tasks' },
  { id: 'completed', label: 'Completed' },
];

function sortByDateAndTime(a, b) {
  const dateA = a.dueDate || '9999-12-31';
  const dateB = b.dueDate || '9999-12-31';
  if (dateA !== dateB) return dateA.localeCompare(dateB);
  const timeA = a.dueTime || '23:59';
  const timeB = b.dueTime || '23:59';
  return timeA.localeCompare(timeB);
}

export default function MyTasks({
  tasks,
  goals,
  lists,
  onSaveTask,
  onToggleTask,
  onDeleteTask,
  onAddList,
  onRenameList,
  onDeleteList,
}) {
  const [activeView, setActiveView] = useState('today');
  const [searchQuery, setSearchQuery] = useState('');
  const [listFilter, setListFilter] = useState('all');
  const [filterOpen, setFilterOpen] = useState(false);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [listModalOpen, setListModalOpen] = useState(false);

  const [feedback, setFeedback] = useState(null);
  const filterRef = useRef(null);
  const feedbackTimerRef = useRef(null);

  const todayISO = getTodayISO();

  useEffect(() => {
    if (!filterOpen) return undefined;
    const handleOutside = (event) => {
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        setFilterOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') setFilterOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [filterOpen]);

  useEffect(() => () => clearTimeout(feedbackTimerRef.current), []);

  const showFeedback = (message, undoAction = null) => {
    clearTimeout(feedbackTimerRef.current);
    setFeedback({ message, undoAction });
    feedbackTimerRef.current = setTimeout(() => {
      setFeedback(null);
    }, 3500);
  };

  // Flat list filtered by active tab, search query, and list name
  const visibleTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return tasks
      .filter((task) => {
        if (activeView === 'today' && task.dueDate !== todayISO) return false;
        if (
          activeView === 'upcoming' &&
          !(task.dueDate && task.dueDate > todayISO)
        ) {
          return false;
        }
        if (
          activeView === 'remaining' &&
          !(!task.completed && task.dueDate === todayISO)
        ) {
          return false;
        }
        if (activeView === 'completed' && !isCompletedToday(task, todayISO)) {
          return false;
        }

        if (listFilter !== 'all' && task.listId !== listFilter) return false;

        if (!query) return true;
        const listName =
          lists.find((item) => item.id === task.listId)?.name?.toLowerCase() ??
          '';
        const goalTitle =
          goals.find((item) => item.id === task.goalId)?.title?.toLowerCase() ??
          '';
        return (
          task.title.toLowerCase().includes(query) ||
          (task.description ?? '').toLowerCase().includes(query) ||
          listName.includes(query) ||
          goalTitle.includes(query)
        );
      })
      .sort((a, b) => {
        if (activeView === 'completed') {
          return (b.completedAt ?? '').localeCompare(a.completedAt ?? '');
        }
        return sortByDateAndTime(a, b);
      });
  }, [tasks, activeView, todayISO, listFilter, searchQuery, lists, goals]);

  const viewCounts = useMemo(
    () => ({
      today: tasks.filter((task) => task.dueDate === todayISO).length,
      upcoming: tasks.filter((task) => task.dueDate && task.dueDate > todayISO)
        .length,
      remaining: tasks.filter(
        (task) => !task.completed && task.dueDate === todayISO
      ).length,
      completed: tasks.filter((task) => isCompletedToday(task, todayISO))
        .length,
    }),
    [tasks, todayISO]
  );

  const taskCountsByList = useMemo(() => {
    const counts = {};
    for (const task of tasks) {
      if (task.listId) {
        counts[task.listId] = (counts[task.listId] ?? 0) + 1;
      }
    }
    return counts;
  }, [tasks]);

  const selectedListName =
    listFilter === 'all'
      ? null
      : lists.find((list) => list.id === listFilter)?.name ?? null;

  const hasActiveSearchOrFilter =
    Boolean(searchQuery.trim()) || listFilter !== 'all';

  const clearAllFilters = () => {
    setSearchQuery('');
    setListFilter('all');
  };

  const handleOpenAdd = () => {
    setEditingTask(null);
    setTaskModalOpen(true);
  };

  const handleOpenEdit = (task) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const handleSaveTaskModal = (savedTask) => {
    const isEdit = Boolean(editingTask);
    onSaveTask(savedTask, isEdit);
    setTaskModalOpen(false);
    setEditingTask(null);
    showFeedback(isEdit ? 'Task updated.' : 'Task added.');
  };

  const handleToggle = (taskId) => {
    const target = tasks.find((item) => item.id === taskId);
    if (!target) return;
    onToggleTask(taskId);
    if (target.completed) {
      showFeedback('Task reopened.');
    } else {
      showFeedback('Task completed.', () => onToggleTask(taskId));
    }
  };

  const handleDelete = (taskId) => {
    onDeleteTask(taskId);
    showFeedback('Task deleted.');
  };

  return (
    <div className="space-y-5">
      {/* Unified toolbar: Search + Filter dropdown + Add Task */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[200px] flex-1">
          <FontAwesomeIcon
            icon={faMagnifyingGlass}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-lilac-ash"
            aria-hidden="true"
          />
          <label htmlFor="task-search-input" className="sr-only">
            Search tasks
          </label>
          <input
            id="task-search-input"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search tasks..."
            className="w-full rounded-lg border border-border-soft bg-white py-2 pl-9 pr-8 text-sm text-space-indigo placeholder:text-lilac-ash focus:border-dusty-grape focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-lilac-ash hover:text-space-indigo cursor-pointer"
            >
              <FontAwesomeIcon icon={faXmark} className="text-xs" />
            </button>
          )}
        </div>

        {/* List-only filter dropdown */}
        <div className="relative" ref={filterRef}>
          <button
            type="button"
            onClick={() => setFilterOpen((prev) => !prev)}
            aria-expanded={filterOpen}
            aria-haspopup="menu"
            className={`inline-flex h-[38px] items-center gap-2 rounded-lg border px-3.5 text-sm transition-colors cursor-pointer ${
              selectedListName
                ? 'border-space-indigo bg-parchment/70 font-medium text-space-indigo'
                : 'border-border-soft bg-white text-dusty-grape hover:bg-parchment/60 hover:text-space-indigo'
            }`}
          >
            <FontAwesomeIcon icon={faFilter} className="text-xs" aria-hidden="true" />
            <span>{selectedListName ?? 'Filter'}</span>
          </button>

          {filterOpen && (
            <div
              role="menu"
              aria-label="Filter by list"
              className="absolute left-0 z-20 mt-2 w-48 rounded-xl border border-border-soft bg-white p-1.5 shadow-[0_8px_24px_rgba(34,34,59,0.08)] sm:left-auto sm:right-0"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setListFilter('all');
                  setFilterOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                  listFilter === 'all'
                    ? 'bg-parchment font-heading font-medium text-space-indigo'
                    : 'text-dusty-grape hover:bg-parchment/70 hover:text-space-indigo'
                }`}
              >
                <span>All lists</span>
                {listFilter === 'all' && (
                  <FontAwesomeIcon icon={faCheck} className="text-[0.65rem]" />
                )}
              </button>

              {lists.map((list) => {
                const isSelected = listFilter === list.id;
                return (
                  <button
                    key={list.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setListFilter(list.id);
                      setFilterOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-parchment font-heading font-medium text-space-indigo'
                        : 'text-dusty-grape hover:bg-parchment/70 hover:text-space-indigo'
                    }`}
                  >
                    <span className="truncate">{list.name}</span>
                    {isSelected && (
                      <FontAwesomeIcon icon={faCheck} className="text-[0.65rem]" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Add Task button on the same row */}
        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex h-[38px] shrink-0 items-center justify-center gap-2 rounded-lg bg-space-indigo px-4 font-heading text-sm font-medium text-white transition-colors hover:bg-dusty-grape cursor-pointer"
        >
          <FontAwesomeIcon icon={faPlus} className="text-xs" aria-hidden="true" />
          <span>Add Task</span>
        </button>
      </div>

      {/* Four task view tabs */}
      <nav
        aria-label="Task views"
        className="flex gap-5 overflow-x-auto border-b border-border-soft"
      >
        {VIEW_TABS.map((tab) => {
          const isActive = activeView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveView(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`-mb-px inline-flex shrink-0 items-center gap-2 border-b-2 pb-2.5 text-sm transition-colors cursor-pointer ${
                isActive
                  ? 'border-space-indigo font-heading font-medium text-space-indigo'
                  : 'border-transparent text-dusty-grape hover:text-space-indigo'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-xs tabular-nums ${
                  isActive ? 'text-dusty-grape' : 'text-lilac-ash'
                }`}
              >
                {viewCounts[tab.id]}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Inline feedback banner */}
      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-3 rounded-lg border border-border-soft bg-white px-4 py-2.5 text-xs text-space-indigo"
        >
          <span className="inline-flex items-center gap-2">
            <FontAwesomeIcon icon={faCheck} className="text-[0.65rem] text-dusty-grape" />
            <span>{feedback.message}</span>
          </span>
          {feedback.undoAction && (
            <button
              type="button"
              onClick={() => {
                feedback.undoAction();
                setFeedback(null);
              }}
              className="font-heading font-medium text-dusty-grape underline underline-offset-2 hover:text-space-indigo cursor-pointer"
            >
              Undo
            </button>
          )}
        </div>
      )}

      {/* Flat task list */}
      {visibleTasks.length === 0 ? (
        <section className="rounded-xl border border-border-soft bg-white px-6 py-12 text-center">
          <p className="font-heading text-base font-medium text-space-indigo">
            {hasActiveSearchOrFilter
              ? 'No matching tasks found.'
              : activeView === 'today'
                ? 'No tasks due today.'
                : activeView === 'upcoming'
                  ? 'No upcoming tasks scheduled.'
                  : activeView === 'completed'
                    ? 'No tasks completed today.'
                    : 'You’re all caught up for today.'}
          </p>
          <p className="mt-1.5 text-sm text-dusty-grape">
            {hasActiveSearchOrFilter
              ? 'Try clearing your search or list filter to see more tasks.'
              : activeView === 'completed'
                ? 'Tasks you finish today will appear here.'
                : 'Use Add Task above whenever you’re ready to add something.'}
          </p>
          {hasActiveSearchOrFilter && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-5 rounded-lg border border-border-soft px-4 py-2 font-heading text-xs font-medium text-space-indigo hover:bg-parchment/70 cursor-pointer"
            >
              Clear search &amp; filter
            </button>
          )}
        </section>
      ) : (
        <section
          aria-label={`${VIEW_TABS.find((tab) => tab.id === activeView)?.label} task list`}
          className="rounded-xl border border-border-soft bg-white"
        >
          <ul className="divide-y divide-border-soft/70">
            {visibleTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                goals={goals}
                lists={lists}
                onToggleComplete={handleToggle}
                onEdit={handleOpenEdit}
                onDelete={handleDelete}
              />
            ))}
          </ul>
        </section>
      )}

      <TaskFormModal
        isOpen={taskModalOpen}
        initialTask={editingTask}
        defaultDueDate={
          activeView === 'upcoming'
            ? undefined
            : activeView === 'today'
              ? todayISO
              : ''
        }
        defaultListId={listFilter !== 'all' ? listFilter : ''}
        goals={goals}
        lists={lists}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTaskModal}
        onOpenManageLists={() => setListModalOpen(true)}
        disableEscape={listModalOpen}
      />

      <ListManagerModal
        isOpen={listModalOpen}
        lists={lists}
        taskCountsByList={taskCountsByList}
        onClose={() => setListModalOpen(false)}
        onAddList={(name) => {
          onAddList(name);
          showFeedback(`List "${name}" created.`);
        }}
        onRenameList={(listId, name) => {
          onRenameList(listId, name);
          showFeedback(`List renamed to "${name}".`);
        }}
        onDeleteList={(listId) => {
          if (listFilter === listId) setListFilter('all');
          onDeleteList(listId);
          showFeedback('List deleted.');
        }}
      />
    </div>
  );
}
