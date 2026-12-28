import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faXmark } from '@fortawesome/free-solid-svg-icons';
import {
  BREAKDOWN_OPTIONS,
  createDefaultCheckpoints,
} from '../../utils/goalUtils';

const CATEGORY_OPTIONS = [
  'Personal growth',
  'Learning',
  'Health',
  'Wellbeing',
  'Creative',
  'Career',
  'Finance',
  'Personal',
];

const YEAR_OPTIONS = [2026, 2027, 2028, 2025];

export default function GoalFormModal({
  isOpen,
  initialGoal,
  onClose,
  onSave,
}) {
  const isEditing = Boolean(initialGoal);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Personal growth');
  const [year, setYear] = useState(2026);
  const [targetDate, setTargetDate] = useState('2026-12-31');
  const [breakdownType, setBreakdownType] = useState('none');
  const [customPeriods, setCustomPeriods] = useState(['Phase 1', 'Phase 2']);
  const [newPeriodInput, setNewPeriodInput] = useState('');
  const [starterMilestone, setStarterMilestone] = useState('');
  const [starterDueDate, setStarterDueDate] = useState('');
  const [starterTask, setStarterTask] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialGoal) {
      setTitle(initialGoal.title ?? '');
      setDescription(initialGoal.description ?? '');
      setCategory(initialGoal.category ?? 'Personal growth');
      setYear(initialGoal.timeframe?.year ?? 2026);
      setTargetDate(initialGoal.timeframe?.targetDate ?? '2026-12-31');
      setBreakdownType(initialGoal.breakdownType ?? 'none');
      setCustomPeriods(
        initialGoal.breakdownType === 'custom' && initialGoal.checkpoints?.length
          ? initialGoal.checkpoints.map((cp) => cp.title)
          : ['Phase 1', 'Phase 2']
      );
      setStarterMilestone('');
      setStarterDueDate('');
      setStarterTask('');
    } else {
      setTitle('');
      setDescription('');
      setCategory('Personal growth');
      setYear(2026);
      setTargetDate('2026-12-31');
      setBreakdownType('none');
      setCustomPeriods(['Phase 1', 'Phase 2']);
      setNewPeriodInput('');
      setStarterMilestone('');
      setStarterDueDate('');
      setStarterTask('');
    }
  }, [isOpen, initialGoal]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleEscape = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleYearChange = (nextYear) => {
    setYear(nextYear);
    if (!isEditing) {
      setTargetDate(`${nextYear}-12-31`);
    }
  };

  const handleAddCustomPeriod = () => {
    const trimmed = newPeriodInput.trim();
    if (!trimmed) return;
    setCustomPeriods((prev) => [...prev, trimmed]);
    setNewPeriodInput('');
  };

  const handleRemoveCustomPeriod = (index) => {
    setCustomPeriods((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    let checkpoints = [];

    if (isEditing && initialGoal.breakdownType === breakdownType) {
      checkpoints = initialGoal.checkpoints ?? [];
    } else if (breakdownType === 'custom') {
      const validPeriods = customPeriods.map((p) => p.trim()).filter(Boolean);
      const list = validPeriods.length > 0 ? validPeriods : ['Phase 1'];
      checkpoints = list.map((periodTitle, idx) => ({
        id: `cp-${Date.now()}-${idx}`,
        title: periodTitle,
        periodLabel: `Custom period ${idx + 1}`,
        targetDate: targetDate || `${year}-12-31`,
        isCurrent: idx === 0,
        milestones: [],
      }));
    } else if (breakdownType !== 'none') {
      checkpoints = createDefaultCheckpoints(breakdownType, year);
    }

    if (!isEditing && starterMilestone.trim() && checkpoints.length > 0) {
      const currentIdx = Math.max(
        0,
        checkpoints.findIndex((cp) => cp.isCurrent)
      );
      const tasks = starterTask.trim()
        ? [
            {
              id: `mt-${Date.now()}`,
              title: starterTask.trim(),
              completed: false,
            },
          ]
        : [];
      checkpoints = checkpoints.map((cp, idx) =>
        idx === currentIdx
          ? {
              ...cp,
              milestones: [
                {
                  id: `ms-${Date.now()}`,
                  title: starterMilestone.trim(),
                  dueDate: starterDueDate || cp.targetDate,
                  completed: false,
                  tasks,
                },
              ],
            }
          : cp
      );
    }

    onSave({
      id: initialGoal?.id ?? `goal-${Date.now()}`,
      title: trimmedTitle,
      description: description.trim(),
      category,
      timeframe: {
        type: 'yearly',
        year,
        label: String(year),
        targetDate: targetDate || `${year}-12-31`,
      },
      status: initialGoal?.status ?? 'active',
      breakdownType,
      progress:
        breakdownType === 'none' ? (initialGoal?.progress ?? 0) : 0,
      checkpoints,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="goal-modal-title"
    >
      <div
        className="fixed inset-0 bg-space-indigo/35"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-border-soft bg-white shadow-[0_16px_48px_rgba(34,34,59,0.16)]">
        <div className="flex items-center justify-between border-b border-border-soft px-6 py-4">
          <div>
            <h2
              id="goal-modal-title"
              className="font-heading text-lg font-semibold tracking-[-0.02em] text-space-indigo"
            >
              {isEditing ? 'Edit goal' : 'Create a new goal'}
            </h2>
            <p className="mt-0.5 text-xs text-dusty-grape">
              Start with what matters this year — break it down only if it helps.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close goal form"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-dusty-grape hover:bg-parchment hover:text-space-indigo cursor-pointer"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Step 1 */}
          <fieldset className="space-y-3">
            <legend className="font-heading text-xs font-medium uppercase tracking-[0.08em] text-lilac-ash">
              1. Describe your goal
            </legend>
            <div>
              <label
                htmlFor="goal-title-input"
                className="mb-1 block text-xs font-medium text-dusty-grape"
              >
                Goal title
              </label>
              <input
                id="goal-title-input"
                type="text"
                required
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Improve my programming skills"
                className="w-full rounded-lg border border-border-soft bg-white px-3.5 py-2 text-sm text-space-indigo placeholder:text-lilac-ash focus:border-dusty-grape focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="goal-desc-input"
                  className="mb-1 block text-xs font-medium text-dusty-grape"
                >
                  Short description{' '}
                  <span className="font-normal text-lilac-ash">(optional)</span>
                </label>
                <textarea
                  id="goal-desc-input"
                  rows={2}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="What does progress look like for you?"
                  className="w-full resize-none rounded-lg border border-border-soft bg-white px-3.5 py-2 text-sm text-space-indigo placeholder:text-lilac-ash focus:border-dusty-grape focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="goal-category-select"
                  className="mb-1 block text-xs font-medium text-dusty-grape"
                >
                  Category
                </label>
                <select
                  id="goal-category-select"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="w-full rounded-lg border border-border-soft bg-white px-3 py-2 text-sm text-space-indigo focus:border-dusty-grape focus:outline-none"
                >
                  {CATEGORY_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </fieldset>

          {/* Step 2 */}
          <fieldset className="space-y-3 border-t border-border-soft/80 pt-5">
            <legend className="font-heading text-xs font-medium uppercase tracking-[0.08em] text-lilac-ash">
              2. Timeframe
            </legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="goal-year-select"
                  className="mb-1 block text-xs font-medium text-dusty-grape"
                >
                  Goal year
                </label>
                <select
                  id="goal-year-select"
                  value={year}
                  onChange={(event) => handleYearChange(Number(event.target.value))}
                  className="w-full rounded-lg border border-border-soft bg-white px-3 py-2 text-sm text-space-indigo focus:border-dusty-grape focus:outline-none"
                >
                  {YEAR_OPTIONS.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr} (Yearly goal)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="goal-target-date"
                  className="mb-1 block text-xs font-medium text-dusty-grape"
                >
                  Target date
                </label>
                <input
                  id="goal-target-date"
                  type="date"
                  value={targetDate}
                  onChange={(event) => setTargetDate(event.target.value)}
                  className="w-full rounded-lg border border-border-soft bg-white px-3 py-2 text-sm text-space-indigo focus:border-dusty-grape focus:outline-none"
                />
              </div>
            </div>
          </fieldset>

          {/* Step 3 */}
          <fieldset className="space-y-3 border-t border-border-soft/80 pt-5">
            <legend className="font-heading text-xs font-medium uppercase tracking-[0.08em] text-lilac-ash">
              3. How would you like to break it down?{' '}
              <span className="font-body normal-case tracking-normal text-lilac-ash">
                (optional)
              </span>
            </legend>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {BREAKDOWN_OPTIONS.map((option) => {
                const selected = breakdownType === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setBreakdownType(option.id)}
                    className={`rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-space-indigo bg-parchment/70'
                        : 'border-border-soft bg-white hover:border-almond-silk hover:bg-parchment-light'
                    }`}
                  >
                    <p className="font-heading text-sm font-medium text-space-indigo">
                      {option.label}
                    </p>
                    <p className="mt-0.5 text-xs leading-snug text-dusty-grape">
                      {option.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {isEditing && initialGoal.breakdownType !== breakdownType && (
              <p className="rounded-lg border border-almond-silk/70 bg-parchment-light px-3 py-2 text-xs text-dusty-grape">
                Changing the breakdown structure will create a fresh set of checkpoints for this goal.
              </p>
            )}

            {breakdownType === 'custom' &&
              !(isEditing && initialGoal.breakdownType === 'custom') && (
                <div className="rounded-lg border border-border-soft bg-parchment-light p-3.5 space-y-2.5">
                  <p className="text-xs font-medium text-dusty-grape">
                    Define your custom periods
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {customPeriods.map((period, idx) => (
                      <span
                        key={`${period}-${idx}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border-soft bg-white px-2.5 py-1 text-xs text-space-indigo"
                      >
                        <span>{period}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveCustomPeriod(idx)}
                          aria-label={`Remove ${period}`}
                          className="text-lilac-ash hover:text-space-indigo cursor-pointer"
                        >
                          <FontAwesomeIcon icon={faXmark} className="text-[0.65rem]" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newPeriodInput}
                      onChange={(event) => setNewPeriodInput(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                          event.preventDefault();
                          handleAddCustomPeriod();
                        }
                      }}
                      placeholder="Add a period (e.g. Phase 3)"
                      className="flex-1 rounded-lg border border-border-soft bg-white px-3 py-1.5 text-xs text-space-indigo placeholder:text-lilac-ash focus:border-dusty-grape focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomPeriod}
                      className="inline-flex items-center gap-1 rounded-lg border border-border-soft bg-white px-3 py-1.5 font-heading text-xs font-medium text-space-indigo hover:bg-parchment cursor-pointer"
                    >
                      <FontAwesomeIcon icon={faPlus} className="text-[0.6rem]" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              )}
          </fieldset>

          {/* Step 4 (optional starter milestone when creating with checkpoints) */}
          {!isEditing && breakdownType !== 'none' && (
            <fieldset className="space-y-3 border-t border-border-soft/80 pt-5">
              <legend className="font-heading text-xs font-medium uppercase tracking-[0.08em] text-lilac-ash">
                4. Add a first milestone{' '}
                <span className="font-body normal-case tracking-normal text-lilac-ash">
                  (optional — you can add more anytime)
                </span>
              </legend>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="starter-milestone-input"
                    className="mb-1 block text-xs font-medium text-dusty-grape"
                  >
                    Milestone
                  </label>
                  <input
                    id="starter-milestone-input"
                    type="text"
                    value={starterMilestone}
                    onChange={(event) => setStarterMilestone(event.target.value)}
                    placeholder="e.g. Complete fundamentals module"
                    className="w-full rounded-lg border border-border-soft bg-white px-3 py-2 text-sm text-space-indigo placeholder:text-lilac-ash focus:border-dusty-grape focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="starter-due-date"
                    className="mb-1 block text-xs font-medium text-dusty-grape"
                  >
                    Due date
                  </label>
                  <input
                    id="starter-due-date"
                    type="date"
                    value={starterDueDate}
                    onChange={(event) => setStarterDueDate(event.target.value)}
                    className="w-full rounded-lg border border-border-soft bg-white px-3 py-2 text-sm text-space-indigo focus:border-dusty-grape focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="starter-task-input"
                  className="mb-1 block text-xs font-medium text-dusty-grape"
                >
                  First small task{' '}
                  <span className="font-normal text-lilac-ash">(optional)</span>
                </label>
                <input
                  id="starter-task-input"
                  type="text"
                  value={starterTask}
                  onChange={(event) => setStarterTask(event.target.value)}
                  placeholder="e.g. Watch lesson 1 and write brief notes"
                  className="w-full rounded-lg border border-border-soft bg-white px-3 py-2 text-sm text-space-indigo placeholder:text-lilac-ash focus:border-dusty-grape focus:outline-none"
                />
              </div>
            </fieldset>
          )}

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
              disabled={!title.trim()}
              className="rounded-lg bg-space-indigo px-4 py-2 font-heading text-sm font-medium text-white transition-colors hover:bg-dusty-grape disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
            >
              {isEditing ? 'Save changes' : 'Create goal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
