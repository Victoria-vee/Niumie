import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheck,
  faPen,
  faPlus,
  faTrashCan,
} from '@fortawesome/free-solid-svg-icons';
import { faCalendar } from '@fortawesome/free-regular-svg-icons';
import GoalFormModal from '../components/goals/GoalFormModal';
import {
  createDefaultCheckpoints,
  formatShortDate,
  getBreakdownLabel,
  getCheckpointProgress,
  getCurrentCheckpoint,
  getGoalProgress,
  getMilestoneProgress,
} from '../utils/goalUtils';

const STATUS_TABS = [
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
  { id: 'unfinished', label: 'Unfinished' },
  { id: 'all', label: 'All' },
];

export default function Goals({
  goals,
  onAddGoal,
  onUpdateGoal,
  onDeleteGoal,
}) {
  const [statusFilter, setStatusFilter] = useState('active');
  const [selectedGoalId, setSelectedGoalId] = useState(
    goals.find((g) => g.status === 'active')?.id ?? goals[0]?.id ?? null
  );
  const [selectedCheckpointId, setSelectedCheckpointId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Inline creation states
  const [addingCheckpoint, setAddingCheckpoint] = useState(false);
  const [newCpTitle, setNewCpTitle] = useState('');
  const [newCpPeriod, setNewCpPeriod] = useState('');
  const [newCpDate, setNewCpDate] = useState('');

  const [addingMilestone, setAddingMilestone] = useState(false);
  const [newMsTitle, setNewMsTitle] = useState('');
  const [newMsDue, setNewMsDue] = useState('');

  const [taskInputs, setTaskInputs] = useState({});

  const filteredGoals = goals.filter((goal) =>
    statusFilter === 'all' ? true : goal.status === statusFilter
  );

  const selectedGoal =
    filteredGoals.find((goal) => goal.id === selectedGoalId) ??
    filteredGoals[0] ??
    null;

  useEffect(() => {
    if (!selectedGoal) {
      setSelectedCheckpointId(null);
      return;
    }
    const checkpoints = selectedGoal.checkpoints ?? [];
    if (checkpoints.length === 0) {
      setSelectedCheckpointId(null);
      return;
    }
    const exists = checkpoints.some((cp) => cp.id === selectedCheckpointId);
    if (!exists) {
      const current = getCurrentCheckpoint(selectedGoal);
      setSelectedCheckpointId(current?.id ?? checkpoints[0].id);
    }
  }, [selectedGoal?.id, selectedGoal?.checkpoints?.length]);

  const selectedCheckpoint =
    selectedGoal?.checkpoints?.find((cp) => cp.id === selectedCheckpointId) ??
    selectedGoal?.checkpoints?.[0] ??
    null;

  const handleOpenCreate = () => {
    setEditingGoal(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (goal) => {
    setEditingGoal(goal);
    setModalOpen(true);
  };

  const handleSaveGoal = (savedGoal) => {
    if (editingGoal) {
      onUpdateGoal(savedGoal);
      setSelectedGoalId(savedGoal.id);
    } else {
      onAddGoal(savedGoal);
      setStatusFilter('active');
      setSelectedGoalId(savedGoal.id);
    }
    setModalOpen(false);
    setEditingGoal(null);
  };

  const handleDelete = (goalId) => {
    onDeleteGoal(goalId);
    setConfirmDeleteId(null);
    if (selectedGoalId === goalId) {
      setSelectedGoalId(null);
    }
  };

  const handleStatusChange = (goal, nextStatus) => {
    onUpdateGoal({ ...goal, status: nextStatus });
    if (statusFilter !== 'all' && statusFilter !== nextStatus) {
      setStatusFilter(nextStatus);
    }
  };

  const handleSimpleProgressChange = (goal, nextProgress) => {
    onUpdateGoal({ ...goal, progress: Number(nextProgress) });
  };

  const handleQuickBreakdown = (goal, breakdownType) => {
    const year = goal.timeframe?.year ?? 2026;
    const checkpoints = createDefaultCheckpoints(breakdownType, year);
    onUpdateGoal({ ...goal, breakdownType, checkpoints });
    const current = checkpoints.find((cp) => cp.isCurrent) ?? checkpoints[0];
    setSelectedCheckpointId(current?.id ?? null);
  };

  const handleAddCheckpoint = (event) => {
    event.preventDefault();
    if (!selectedGoal || !newCpTitle.trim()) return;
    const newCp = {
      id: `cp-${Date.now()}`,
      title: newCpTitle.trim(),
      periodLabel: newCpPeriod.trim() || 'Custom period',
      targetDate: newCpDate || selectedGoal.timeframe?.targetDate || '2026-12-31',
      isCurrent: (selectedGoal.checkpoints ?? []).length === 0,
      milestones: [],
    };
    const nextCheckpoints = [...(selectedGoal.checkpoints ?? []), newCp];
    onUpdateGoal({
      ...selectedGoal,
      breakdownType:
        selectedGoal.breakdownType === 'none'
          ? 'custom'
          : selectedGoal.breakdownType,
      checkpoints: nextCheckpoints,
    });
    setSelectedCheckpointId(newCp.id);
    setNewCpTitle('');
    setNewCpPeriod('');
    setNewCpDate('');
    setAddingCheckpoint(false);
  };

  const handleSetCurrentCheckpoint = (checkpointId) => {
    if (!selectedGoal) return;
    onUpdateGoal({
      ...selectedGoal,
      checkpoints: selectedGoal.checkpoints.map((cp) => ({
        ...cp,
        isCurrent: cp.id === checkpointId,
      })),
    });
  };

  const handleDeleteCheckpoint = (checkpointId) => {
    if (!selectedGoal) return;
    const remaining = selectedGoal.checkpoints.filter(
      (cp) => cp.id !== checkpointId
    );
    const hasCurrent = remaining.some((cp) => cp.isCurrent);
    const nextCheckpoints =
      remaining.length > 0 && !hasCurrent
        ? remaining.map((cp, idx) => ({ ...cp, isCurrent: idx === 0 }))
        : remaining;

    onUpdateGoal({
      ...selectedGoal,
      breakdownType:
        nextCheckpoints.length === 0 ? 'none' : selectedGoal.breakdownType,
      checkpoints: nextCheckpoints,
    });
  };

  const handleAddMilestone = (event) => {
    event.preventDefault();
    if (!selectedGoal || !selectedCheckpoint || !newMsTitle.trim()) return;
    const newMs = {
      id: `ms-${Date.now()}`,
      title: newMsTitle.trim(),
      dueDate: newMsDue || selectedCheckpoint.targetDate || '',
      completed: false,
      tasks: [],
    };
    onUpdateGoal({
      ...selectedGoal,
      checkpoints: selectedGoal.checkpoints.map((cp) =>
        cp.id === selectedCheckpoint.id
          ? { ...cp, milestones: [...(cp.milestones ?? []), newMs] }
          : cp
      ),
    });
    setNewMsTitle('');
    setNewMsDue('');
    setAddingMilestone(false);
  };

  const handleToggleMilestone = (milestoneId) => {
    if (!selectedGoal || !selectedCheckpoint) return;
    onUpdateGoal({
      ...selectedGoal,
      checkpoints: selectedGoal.checkpoints.map((cp) => {
        if (cp.id !== selectedCheckpoint.id) return cp;
        return {
          ...cp,
          milestones: (cp.milestones ?? []).map((ms) => {
            if (ms.id !== milestoneId) return ms;
            const nextDone = !ms.completed;
            return {
              ...ms,
              completed: nextDone,
              tasks: (ms.tasks ?? []).map((t) => ({ ...t, completed: nextDone })),
            };
          }),
        };
      }),
    });
  };

  const handleDeleteMilestone = (milestoneId) => {
    if (!selectedGoal || !selectedCheckpoint) return;
    onUpdateGoal({
      ...selectedGoal,
      checkpoints: selectedGoal.checkpoints.map((cp) =>
        cp.id === selectedCheckpoint.id
          ? {
              ...cp,
              milestones: (cp.milestones ?? []).filter(
                (ms) => ms.id !== milestoneId
              ),
            }
          : cp
      ),
    });
  };

  const handleAddTask = (milestoneId) => {
    const raw = (taskInputs[milestoneId] ?? '').trim();
    if (!raw || !selectedGoal || !selectedCheckpoint) return;
    onUpdateGoal({
      ...selectedGoal,
      checkpoints: selectedGoal.checkpoints.map((cp) => {
        if (cp.id !== selectedCheckpoint.id) return cp;
        return {
          ...cp,
          milestones: (cp.milestones ?? []).map((ms) =>
            ms.id === milestoneId
              ? {
                  ...ms,
                  completed: false,
                  tasks: [
                    ...(ms.tasks ?? []),
                    { id: `mt-${Date.now()}`, title: raw, completed: false },
                  ],
                }
              : ms
          ),
        };
      }),
    });
    setTaskInputs((prev) => ({ ...prev, [milestoneId]: '' }));
  };

  const handleToggleTask = (milestoneId, taskId) => {
    if (!selectedGoal || !selectedCheckpoint) return;
    onUpdateGoal({
      ...selectedGoal,
      checkpoints: selectedGoal.checkpoints.map((cp) => {
        if (cp.id !== selectedCheckpoint.id) return cp;
        return {
          ...cp,
          milestones: (cp.milestones ?? []).map((ms) => {
            if (ms.id !== milestoneId) return ms;
            const nextTasks = (ms.tasks ?? []).map((task) =>
              task.id === taskId
                ? { ...task, completed: !task.completed }
                : task
            );
            const allDone =
              nextTasks.length > 0 && nextTasks.every((task) => task.completed);
            return { ...ms, tasks: nextTasks, completed: allDone };
          }),
        };
      }),
    });
  };

  const handleDeleteTask = (milestoneId, taskId) => {
    if (!selectedGoal || !selectedCheckpoint) return;
    onUpdateGoal({
      ...selectedGoal,
      checkpoints: selectedGoal.checkpoints.map((cp) => {
        if (cp.id !== selectedCheckpoint.id) return cp;
        return {
          ...cp,
          milestones: (cp.milestones ?? []).map((ms) => {
            if (ms.id !== milestoneId) return ms;
            const nextTasks = (ms.tasks ?? []).filter(
              (task) => task.id !== taskId
            );
            const allDone =
              nextTasks.length > 0
                ? nextTasks.every((task) => task.completed)
                : ms.completed;
            return { ...ms, tasks: nextTasks, completed: allDone };
          }),
        };
      }),
    });
  };

  const getTabCount = (tabId) =>
    tabId === 'all'
      ? goals.length
      : goals.filter((goal) => goal.status === tabId).length;

  return (
    <div className="space-y-6">
      {/* Top action bar */}
      <section className="flex flex-col gap-4 rounded-xl border border-border-soft bg-parchment px-5 py-5 sm:flex-row sm:items-end sm:justify-between sm:px-6">
        <div>
          <h2 className="font-heading text-xl font-semibold tracking-[-0.02em] text-space-indigo sm:text-2xl">
            Plan your year, your way.
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-dusty-grape">
            Create yearly goals and organise them into quarters, months, six-month
            periods, custom phases — or keep them simple.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg bg-space-indigo px-4 py-2.5 font-heading text-sm font-medium text-white transition-colors hover:bg-dusty-grape sm:self-auto cursor-pointer"
        >
          <FontAwesomeIcon icon={faPlus} className="text-xs" aria-hidden="true" />
          <span>New goal</span>
        </button>
      </section>

      {/* Status filter tabs */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-border-soft pb-3">
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              aria-pressed={active}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-colors cursor-pointer ${
                active
                  ? 'bg-space-indigo font-heading font-medium text-white'
                  : 'text-dusty-grape hover:bg-parchment hover:text-space-indigo'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-xs tabular-nums ${
                  active ? 'text-almond-silk' : 'text-lilac-ash'
                }`}
              >
                {getTabCount(tab.id)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main two-column Goals workspace */}
      {filteredGoals.length === 0 ? (
        <section className="rounded-xl border border-border-soft bg-white px-6 py-12 text-center">
          <p className="font-heading text-base font-medium text-space-indigo">
            No {statusFilter === 'all' ? '' : statusFilter} goals yet.
          </p>
          <p className="mt-1.5 text-sm text-dusty-grape">
            Create a goal to start mapping out your year at your own pace.
          </p>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-space-indigo px-4 py-2 font-heading text-sm font-medium text-white hover:bg-dusty-grape cursor-pointer"
          >
            <FontAwesomeIcon icon={faPlus} className="text-xs" aria-hidden="true" />
            <span>Create your first goal</span>
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Goals list */}
          <aside className="space-y-2.5 lg:col-span-4" aria-label="Goals list">
            {filteredGoals.map((goal) => {
              const isSelected = selectedGoal?.id === goal.id;
              const progress = getGoalProgress(goal);
              const currentCp = getCurrentCheckpoint(goal);

              return (
                <button
                  key={goal.id}
                  type="button"
                  onClick={() => {
                    setSelectedGoalId(goal.id);
                    setConfirmDeleteId(null);
                    setAddingMilestone(false);
                    setAddingCheckpoint(false);
                  }}
                  aria-current={isSelected ? 'true' : undefined}
                  className={`w-full rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-space-indigo bg-white'
                      : 'border-border-soft bg-white hover:border-almond-silk hover:bg-parchment-light/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-heading text-[0.9375rem] font-medium leading-snug text-space-indigo">
                      {goal.title}
                    </p>
                    <span className="shrink-0 font-heading text-xs font-semibold text-space-indigo tabular-nums">
                      {progress}%
                    </span>
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-lilac-ash">
                    <span>{goal.timeframe?.label ?? '2026'}</span>
                    <span aria-hidden="true">·</span>
                    <span>{getBreakdownLabel(goal.breakdownType)}</span>
                    {currentCp && goal.status === 'active' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-dusty-grape">{currentCp.title}</span>
                      </>
                    )}
                  </div>

                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-parchment">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isSelected ? 'bg-space-indigo' : 'bg-dusty-grape'
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </aside>

          {/* Selected goal detail */}
          {selectedGoal && (
            <section
              aria-labelledby="selected-goal-heading"
              className="rounded-xl border border-border-soft bg-white lg:col-span-8"
            >
              {/* Goal header */}
              <div className="border-b border-border-soft p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-dusty-grape">
                      <span className="rounded-full bg-parchment px-2.5 py-0.5 font-heading font-medium text-space-indigo">
                        {selectedGoal.timeframe?.label ?? '2026'}
                      </span>
                      <span>{selectedGoal.category}</span>
                      <span aria-hidden="true" className="text-lilac-ash">
                        ·
                      </span>
                      <span className="text-lilac-ash">
                        {getBreakdownLabel(selectedGoal.breakdownType)}
                      </span>
                    </div>

                    <h3
                      id="selected-goal-heading"
                      className="mt-2 font-heading text-xl font-semibold tracking-[-0.02em] text-space-indigo"
                    >
                      {selectedGoal.title}
                    </h3>

                    {selectedGoal.description && (
                      <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-dusty-grape">
                        {selectedGoal.description}
                      </p>
                    )}

                    {selectedGoal.timeframe?.targetDate && (
                      <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs text-lilac-ash">
                        <FontAwesomeIcon icon={faCalendar} className="text-[0.7rem]" />
                        <span>
                          Target date: {formatShortDate(selectedGoal.timeframe.targetDate)}
                        </span>
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label htmlFor="goal-status-select" className="sr-only">
                      Goal status
                    </label>
                    <select
                      id="goal-status-select"
                      value={selectedGoal.status}
                      onChange={(event) =>
                        handleStatusChange(selectedGoal, event.target.value)
                      }
                      className="rounded-lg border border-border-soft bg-white px-2.5 py-1.5 text-xs text-dusty-grape focus:border-dusty-grape focus:outline-none cursor-pointer"
                    >
                      <option value="active">Active</option>
                      <option value="completed">Completed</option>
                      <option value="unfinished">Unfinished</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => handleOpenEdit(selectedGoal)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border-soft px-2.5 py-1.5 font-heading text-xs font-medium text-space-indigo hover:bg-parchment/70 cursor-pointer"
                    >
                      <FontAwesomeIcon icon={faPen} className="text-[0.65rem]" />
                      <span>Edit</span>
                    </button>

                    {confirmDeleteId === selectedGoal.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDelete(selectedGoal.id)}
                          className="rounded-lg bg-status-high px-2.5 py-1.5 font-heading text-xs font-medium text-white cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg px-2 py-1.5 text-xs text-dusty-grape hover:bg-parchment cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(selectedGoal.id)}
                        aria-label={`Delete ${selectedGoal.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-soft text-lilac-ash hover:border-almond-silk hover:bg-parchment-light hover:text-status-high cursor-pointer"
                      >
                        <FontAwesomeIcon icon={faTrashCan} className="text-xs" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Overall progress */}
                <div className="mt-5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-dusty-grape">Overall progress</span>
                    <span className="font-heading font-semibold text-space-indigo tabular-nums">
                      {getGoalProgress(selectedGoal)}%
                    </span>
                  </div>
                  <div
                    className="mt-2 h-2 w-full overflow-hidden rounded-full bg-parchment"
                    role="progressbar"
                    aria-valuenow={getGoalProgress(selectedGoal)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${selectedGoal.title} overall progress`}
                  >
                    <div
                      className="h-full rounded-full bg-space-indigo transition-all duration-300"
                      style={{ width: `${getGoalProgress(selectedGoal)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Checkpoints body */}
              <div className="p-5 sm:p-6">
                {(!selectedGoal.checkpoints || selectedGoal.checkpoints.length === 0) ? (
                  <div className="space-y-5">
                    <div>
                      <label
                        htmlFor="simple-progress-range"
                        className="block font-heading text-sm font-medium text-space-indigo"
                      >
                        Update overall progress
                      </label>
                      <p className="mt-0.5 text-xs text-dusty-grape">
                        This goal is kept simple with no checkpoints. Adjust your progress whenever you check in.
                      </p>
                      <div className="mt-3 flex items-center gap-4">
                        <input
                          id="simple-progress-range"
                          type="range"
                          min={0}
                          max={100}
                          step={5}
                          value={selectedGoal.progress ?? 0}
                          onChange={(event) =>
                            handleSimpleProgressChange(selectedGoal, event.target.value)
                          }
                          className="w-full accent-space-indigo cursor-pointer"
                        />
                        <span className="w-10 text-right font-heading text-sm font-semibold text-space-indigo tabular-nums">
                          {selectedGoal.progress ?? 0}%
                        </span>
                      </div>
                    </div>

                    <div className="rounded-xl border border-border-soft bg-parchment-light p-4">
                      <p className="font-heading text-sm font-medium text-space-indigo">
                        Want to break this goal down?
                      </p>
                      <p className="mt-0.5 text-xs text-dusty-grape">
                        Optional — divide it into periods whenever you&apos;d like more structure.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {[
                          { id: 'quarterly', label: 'Quarterly' },
                          { id: 'monthly', label: 'Monthly' },
                          { id: 'six-month', label: 'Every 6 months' },
                          { id: 'custom', label: 'Custom periods' },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleQuickBreakdown(selectedGoal, opt.id)}
                            className="rounded-lg border border-border-soft bg-white px-3 py-1.5 font-heading text-xs font-medium text-space-indigo hover:border-space-indigo hover:bg-parchment/60 cursor-pointer"
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {/* Checkpoint switcher */}
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-heading text-sm font-semibold text-space-indigo">
                          Checkpoints
                        </h4>
                        <button
                          type="button"
                          onClick={() => setAddingCheckpoint((prev) => !prev)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-dusty-grape hover:text-space-indigo cursor-pointer"
                        >
                          <FontAwesomeIcon icon={faPlus} className="text-[0.65rem]" />
                          <span>{addingCheckpoint ? 'Close' : 'Add period'}</span>
                        </button>
                      </div>

                      {addingCheckpoint && (
                        <form
                          onSubmit={handleAddCheckpoint}
                          className="mt-3 grid grid-cols-1 gap-2.5 rounded-lg border border-border-soft bg-parchment-light p-3.5 sm:grid-cols-3"
                        >
                          <input
                            type="text"
                            required
                            value={newCpTitle}
                            onChange={(event) => setNewCpTitle(event.target.value)}
                            placeholder="Period title (e.g. Phase 3)"
                            className="rounded-lg border border-border-soft bg-white px-3 py-1.5 text-xs text-space-indigo placeholder:text-lilac-ash focus:border-dusty-grape focus:outline-none"
                          />
                          <input
                            type="text"
                            value={newCpPeriod}
                            onChange={(event) => setNewCpPeriod(event.target.value)}
                            placeholder="Label (e.g. Autumn 2026)"
                            className="rounded-lg border border-border-soft bg-white px-3 py-1.5 text-xs text-space-indigo placeholder:text-lilac-ash focus:border-dusty-grape focus:outline-none"
                          />
                          <div className="flex gap-2">
                            <input
                              type="date"
                              value={newCpDate}
                              onChange={(event) => setNewCpDate(event.target.value)}
                              className="min-w-0 flex-1 rounded-lg border border-border-soft bg-white px-2.5 py-1.5 text-xs text-space-indigo focus:border-dusty-grape focus:outline-none"
                            />
                            <button
                              type="submit"
                              className="rounded-lg bg-space-indigo px-3 py-1.5 font-heading text-xs font-medium text-white hover:bg-dusty-grape cursor-pointer"
                            >
                              Add
                            </button>
                          </div>
                        </form>
                      )}

                      <div className="mt-3 flex flex-wrap gap-2">
                        {selectedGoal.checkpoints.map((cp) => {
                          const isSelectedCp = selectedCheckpoint?.id === cp.id;
                          const cpProgress = getCheckpointProgress(cp);
                          return (
                            <button
                              key={cp.id}
                              type="button"
                              onClick={() => {
                                setSelectedCheckpointId(cp.id);
                                setAddingMilestone(false);
                              }}
                              aria-pressed={isSelectedCp}
                              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs transition-colors cursor-pointer ${
                                isSelectedCp
                                  ? 'border-space-indigo bg-space-indigo text-white'
                                  : 'border-border-soft bg-parchment-light text-dusty-grape hover:border-almond-silk hover:text-space-indigo'
                              }`}
                            >
                              <span className="font-heading font-medium">{cp.title}</span>
                              {cp.isCurrent && (
                                <span
                                  className={`rounded px-1.5 py-0.5 text-[0.625rem] ${
                                    isSelectedCp
                                      ? 'bg-almond-silk/30 text-parchment'
                                      : 'bg-parchment text-space-indigo'
                                  }`}
                                >
                                  Current
                                </span>
                              )}
                              <span
                                className={`tabular-nums ${
                                  isSelectedCp ? 'text-almond-silk' : 'text-lilac-ash'
                                }`}
                              >
                                {cpProgress}%
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Active checkpoint detail & milestones */}
                    {selectedCheckpoint && (
                      <div className="rounded-xl border border-border-soft bg-parchment-light/60 p-4 sm:p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h5 className="font-heading text-base font-semibold text-space-indigo">
                              {selectedCheckpoint.title}
                            </h5>
                            <p className="mt-0.5 text-xs text-lilac-ash">
                              {selectedCheckpoint.periodLabel}
                              {selectedCheckpoint.targetDate
                                ? ` · Due ${formatShortDate(selectedCheckpoint.targetDate)}`
                                : ''}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {!selectedCheckpoint.isCurrent && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleSetCurrentCheckpoint(selectedCheckpoint.id)
                                }
                                className="rounded-lg border border-border-soft bg-white px-2.5 py-1 text-xs text-dusty-grape hover:border-space-indigo hover:text-space-indigo cursor-pointer"
                              >
                                Mark as current
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteCheckpoint(selectedCheckpoint.id)
                              }
                              aria-label={`Remove ${selectedCheckpoint.title}`}
                              className="rounded-lg border border-border-soft bg-white px-2 py-1 text-xs text-lilac-ash hover:text-status-high cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center gap-3">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white">
                            <div
                              className="h-full rounded-full bg-dusty-grape transition-all duration-300"
                              style={{
                                width: `${getCheckpointProgress(selectedCheckpoint)}%`,
                              }}
                            />
                          </div>
                          <span className="font-heading text-xs font-medium text-space-indigo tabular-nums">
                            {getCheckpointProgress(selectedCheckpoint)}%
                          </span>
                        </div>

                        {/* Milestones list */}
                        <div className="mt-5 space-y-3">
                          <div className="flex items-center justify-between">
                            <p className="font-heading text-xs font-medium uppercase tracking-[0.06em] text-lilac-ash">
                              Milestones &amp; tasks
                            </p>
                            <button
                              type="button"
                              onClick={() => setAddingMilestone((prev) => !prev)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-space-indigo hover:text-dusty-grape cursor-pointer"
                            >
                              <FontAwesomeIcon icon={faPlus} className="text-[0.65rem]" />
                              <span>{addingMilestone ? 'Close' : 'Add milestone'}</span>
                            </button>
                          </div>

                          {addingMilestone && (
                            <form
                              onSubmit={handleAddMilestone}
                              className="flex flex-col gap-2 rounded-lg border border-border-soft bg-white p-3 sm:flex-row sm:items-center"
                            >
                              <input
                                type="text"
                                required
                                value={newMsTitle}
                                onChange={(event) => setNewMsTitle(event.target.value)}
                                placeholder="Milestone title"
                                className="flex-1 rounded-lg border border-border-soft px-3 py-1.5 text-xs text-space-indigo placeholder:text-lilac-ash focus:border-dusty-grape focus:outline-none"
                              />
                              <input
                                type="date"
                                value={newMsDue}
                                onChange={(event) => setNewMsDue(event.target.value)}
                                className="rounded-lg border border-border-soft px-2.5 py-1.5 text-xs text-space-indigo focus:border-dusty-grape focus:outline-none"
                              />
                              <button
                                type="submit"
                                className="rounded-lg bg-space-indigo px-3 py-1.5 font-heading text-xs font-medium text-white hover:bg-dusty-grape cursor-pointer"
                              >
                                Save
                              </button>
                            </form>
                          )}

                          {(selectedCheckpoint.milestones ?? []).length === 0 ? (
                            <p className="rounded-lg border border-dashed border-border-soft bg-white px-4 py-5 text-center text-xs text-lilac-ash">
                              No milestones in {selectedCheckpoint.title} yet. Add one when you&apos;re ready.
                            </p>
                          ) : (
                            <ul className="space-y-2.5">
                              {selectedCheckpoint.milestones.map((ms) => {
                                const msProgress = getMilestoneProgress(ms);
                                const msTasks = ms.tasks ?? [];
                                return (
                                  <li
                                    key={ms.id}
                                    className="rounded-lg border border-border-soft bg-white p-3.5"
                                  >
                                    <div className="flex items-start gap-3">
                                      <button
                                        type="button"
                                        role="checkbox"
                                        aria-checked={ms.completed}
                                        aria-label={`Mark milestone "${ms.title}" as ${ms.completed ? 'incomplete' : 'complete'}`}
                                        onClick={() => handleToggleMilestone(ms.id)}
                                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border transition-colors cursor-pointer ${
                                          ms.completed
                                            ? 'border-space-indigo bg-space-indigo text-white'
                                            : 'border-lilac-ash/70 bg-white text-transparent hover:border-space-indigo'
                                        }`}
                                      >
                                        <FontAwesomeIcon
                                          icon={faCheck}
                                          className="text-[0.65rem]"
                                        />
                                      </button>

                                      <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                          <p
                                            className={`text-sm font-medium ${
                                              ms.completed
                                                ? 'text-lilac-ash line-through'
                                                : 'text-space-indigo'
                                            }`}
                                          >
                                            {ms.title}
                                          </p>
                                          <div className="flex items-center gap-2 text-xs text-lilac-ash">
                                            {ms.dueDate && (
                                              <span>{formatShortDate(ms.dueDate)}</span>
                                            )}
                                            {msTasks.length > 0 && (
                                              <span className="font-heading font-medium text-dusty-grape tabular-nums">
                                                {msProgress}%
                                              </span>
                                            )}
                                            <button
                                              type="button"
                                              onClick={() => handleDeleteMilestone(ms.id)}
                                              aria-label={`Delete milestone ${ms.title}`}
                                              className="text-lilac-ash hover:text-status-high cursor-pointer"
                                            >
                                              <FontAwesomeIcon
                                                icon={faTrashCan}
                                                className="text-[0.65rem]"
                                              />
                                            </button>
                                          </div>
                                        </div>

                                        {/* Subtasks */}
                                        {msTasks.length > 0 && (
                                          <ul className="mt-2.5 space-y-1.5 border-l border-border-soft pl-3">
                                            {msTasks.map((task) => (
                                              <li
                                                key={task.id}
                                                className="flex items-center gap-2"
                                              >
                                                <button
                                                  type="button"
                                                  role="checkbox"
                                                  aria-checked={task.completed}
                                                  aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
                                                  onClick={() =>
                                                    handleToggleTask(ms.id, task.id)
                                                  }
                                                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors cursor-pointer ${
                                                    task.completed
                                                      ? 'border-dusty-grape bg-dusty-grape text-white'
                                                      : 'border-lilac-ash/60 bg-white text-transparent hover:border-space-indigo'
                                                  }`}
                                                >
                                                  <FontAwesomeIcon
                                                    icon={faCheck}
                                                    className="text-[0.55rem]"
                                                  />
                                                </button>
                                                <span
                                                  className={`flex-1 text-xs ${
                                                    task.completed
                                                      ? 'text-lilac-ash line-through'
                                                      : 'text-dusty-grape'
                                                  }`}
                                                >
                                                  {task.title}
                                                </span>
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    handleDeleteTask(ms.id, task.id)
                                                  }
                                                  aria-label={`Delete task ${task.title}`}
                                                  className="text-lilac-ash/70 hover:text-status-high cursor-pointer"
                                                >
                                                  <FontAwesomeIcon
                                                    icon={faTrashCan}
                                                    className="text-[0.6rem]"
                                                  />
                                                </button>
                                              </li>
                                            ))}
                                          </ul>
                                        )}

                                        {/* Inline add task */}
                                        <div className="mt-2.5 flex items-center gap-2">
                                          <input
                                            type="text"
                                            value={taskInputs[ms.id] ?? ''}
                                            onChange={(event) =>
                                              setTaskInputs((prev) => ({
                                                ...prev,
                                                [ms.id]: event.target.value,
                                              }))
                                            }
                                            onKeyDown={(event) => {
                                              if (event.key === 'Enter') {
                                                event.preventDefault();
                                                handleAddTask(ms.id);
                                              }
                                            }}
                                            placeholder="Add a smaller task..."
                                            className="min-w-0 flex-1 rounded-md border border-border-soft bg-parchment-light/60 px-2.5 py-1 text-xs text-space-indigo placeholder:text-lilac-ash focus:border-dusty-grape focus:bg-white focus:outline-none"
                                          />
                                          <button
                                            type="button"
                                            onClick={() => handleAddTask(ms.id)}
                                            className="rounded-md border border-border-soft px-2 py-1 text-xs text-dusty-grape hover:bg-parchment hover:text-space-indigo cursor-pointer"
                                          >
                                            Add
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  </li>
                                );
                              })}
                            </ul>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      )}

      <GoalFormModal
        isOpen={modalOpen}
        initialGoal={editingGoal}
        onClose={() => {
          setModalOpen(false);
          setEditingGoal(null);
        }}
        onSave={handleSaveGoal}
      />
    </div>
  );
}
