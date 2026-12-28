export const BREAKDOWN_OPTIONS = [
  {
    id: 'none',
    label: 'Keep it simple',
    shortLabel: 'No checkpoints',
    description: 'Track overall progress directly without dividing into periods.',
  },
  {
    id: 'quarterly',
    label: 'Quarterly',
    shortLabel: 'Quarterly',
    description: 'Organise into Q1, Q2, Q3, and Q4 checkpoints.',
  },
  {
    id: 'monthly',
    label: 'Monthly',
    shortLabel: 'Monthly',
    description: 'Check in month by month across the year.',
  },
  {
    id: 'six-month',
    label: 'Every 6 months',
    shortLabel: '6-month periods',
    description: 'Split the year into two calm halves (H1 & H2).',
  },
  {
    id: 'custom',
    label: 'Custom periods',
    shortLabel: 'Custom',
    description: 'Create your own phases, sprints, or milestones.',
  },
];

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const SHORT_MONTHS = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
];

export function getBreakdownLabel(breakdownType) {
  return (
    BREAKDOWN_OPTIONS.find((opt) => opt.id === breakdownType)?.shortLabel ??
    'No checkpoints'
  );
}

export function getMilestoneProgress(milestone) {
  if (!milestone) return 0;
  const tasks = milestone.tasks ?? [];
  if (tasks.length === 0) {
    return milestone.completed ? 100 : 0;
  }
  const done = tasks.filter((task) => task.completed).length;
  return Math.round((done / tasks.length) * 100);
}

export function getCheckpointProgress(checkpoint) {
  const milestones = checkpoint?.milestones ?? [];
  if (milestones.length === 0) return 0;
  const total = milestones.reduce(
    (sum, milestone) => sum + getMilestoneProgress(milestone),
    0
  );
  return Math.round(total / milestones.length);
}

export function getGoalProgress(goal) {
  if (!goal) return 0;
  const checkpoints = goal.checkpoints ?? [];
  if (goal.breakdownType === 'none' || checkpoints.length === 0) {
    return Math.min(100, Math.max(0, Math.round(goal.progress ?? 0)));
  }

  const allMilestones = checkpoints.flatMap((cp) => cp.milestones ?? []);
  if (allMilestones.length === 0) {
    return Math.min(100, Math.max(0, Math.round(goal.progress ?? 0)));
  }

  const total = checkpoints.reduce(
    (sum, cp) => sum + getCheckpointProgress(cp),
    0
  );
  return Math.round(total / checkpoints.length);
}

export function getCurrentCheckpoint(goal) {
  if (!goal || goal.breakdownType === 'none') return null;
  const checkpoints = goal.checkpoints ?? [];
  if (checkpoints.length === 0) return null;

  const explicit = checkpoints.find((cp) => cp.isCurrent);
  if (explicit) return explicit;

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = checkpoints.find(
    (cp) => cp.targetDate && cp.targetDate >= today
  );
  if (upcoming) return upcoming;

  const firstIncomplete = checkpoints.find(
    (cp) => getCheckpointProgress(cp) < 100
  );
  return firstIncomplete ?? checkpoints[checkpoints.length - 1];
}

export function getNextMilestone(goal) {
  const checkpoints = goal?.checkpoints ?? [];
  if (checkpoints.length === 0) return null;

  const currentCp = getCurrentCheckpoint(goal);
  const ordered = currentCp
    ? [currentCp, ...checkpoints.filter((cp) => cp.id !== currentCp.id)]
    : checkpoints;

  for (const cp of ordered) {
    const incomplete = (cp.milestones ?? []).filter((ms) => !ms.completed);
    if (incomplete.length > 0) {
      const sorted = [...incomplete].sort((a, b) =>
        (a.dueDate ?? '9999-12-31').localeCompare(b.dueDate ?? '9999-12-31')
      );
      return {
        ...sorted[0],
        checkpointTitle: cp.title,
      };
    }
  }
  return null;
}

export function createDefaultCheckpoints(breakdownType, year = 2026) {
  const timestamp = Date.now();
  const makeId = (suffix) => `cp-${timestamp}-${suffix}`;
  const currentMonth = new Date().getMonth();

  if (breakdownType === 'quarterly') {
    const currentQuarter = Math.floor(currentMonth / 3);
    return [
      { title: 'Q1', periodLabel: `Jan – Mar ${year}`, targetDate: `${year}-03-31` },
      { title: 'Q2', periodLabel: `Apr – Jun ${year}`, targetDate: `${year}-06-30` },
      { title: 'Q3', periodLabel: `Jul – Sep ${year}`, targetDate: `${year}-09-30` },
      { title: 'Q4', periodLabel: `Oct – Dec ${year}`, targetDate: `${year}-12-31` },
    ].map((item, idx) => ({
      id: makeId(`q${idx + 1}`),
      ...item,
      isCurrent: idx === currentQuarter,
      milestones: [],
    }));
  }

  if (breakdownType === 'monthly') {
    return MONTH_NAMES.map((name, idx) => {
      const monthNum = String(idx + 1).padStart(2, '0');
      const lastDay = new Date(year, idx + 1, 0).getDate();
      return {
        id: makeId(`m${idx + 1}`),
        title: name,
        periodLabel: `${name} ${year}`,
        targetDate: `${year}-${monthNum}-${String(lastDay).padStart(2, '0')}`,
        isCurrent: idx === currentMonth,
        milestones: [],
      };
    });
  }

  if (breakdownType === 'six-month') {
    const isSecondHalf = currentMonth >= 6;
    return [
      {
        id: makeId('h1'),
        title: 'H1 — First half',
        periodLabel: `Jan – Jun ${year}`,
        targetDate: `${year}-06-30`,
        isCurrent: !isSecondHalf,
        milestones: [],
      },
      {
        id: makeId('h2'),
        title: 'H2 — Second half',
        periodLabel: `Jul – Dec ${year}`,
        targetDate: `${year}-12-31`,
        isCurrent: isSecondHalf,
        milestones: [],
      },
    ];
  }

  if (breakdownType === 'custom') {
    return [
      {
        id: makeId('c1'),
        title: 'Phase 1',
        periodLabel: 'First phase',
        targetDate: `${year}-06-30`,
        isCurrent: true,
        milestones: [],
      },
      {
        id: makeId('c2'),
        title: 'Phase 2',
        periodLabel: 'Second phase',
        targetDate: `${year}-12-31`,
        isCurrent: false,
        milestones: [],
      },
    ];
  }

  return [];
}

export function formatShortDate(isoDate) {
  if (!isoDate) return '';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function getDateChipParts(isoDate) {
  if (!isoDate) return { month: 'TBD', day: '—' };
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return { month: 'DUE', day: '—' };
  return {
    month: SHORT_MONTHS[parsed.getMonth()],
    day: String(parsed.getDate()).padStart(2, '0'),
  };
}

export function getRelativeDateLabel(isoDate) {
  if (!isoDate) return 'Scheduled';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(target.getTime())) return '';

  const diffDays = Math.round((target.getTime() - today.getTime()) / 86400000);
  if (diffDays < 0) return `${Math.abs(diffDays)}d overdue`;
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays < 7) return `In ${diffDays} days`;
  if (diffDays < 14) return 'Next week';
  const weeks = Math.round(diffDays / 7);
  return `In ${weeks} weeks`;
}

export function getUpcomingMilestonesAndDeadlines(goals, generalDeadlines) {
  const milestoneItems = goals
    .filter((goal) => goal.status === 'active')
    .flatMap((goal) =>
      (goal.checkpoints ?? []).flatMap((cp) =>
        (cp.milestones ?? [])
          .filter((ms) => !ms.completed && ms.dueDate)
          .map((ms) => {
            const chip = getDateChipParts(ms.dueDate);
            return {
              id: `ms-dl-${ms.id}`,
              title: ms.title,
              context: `${goal.title} · ${cp.title}`,
              month: chip.month,
              day: chip.day,
              sortDate: ms.dueDate,
              relative: getRelativeDateLabel(ms.dueDate),
              kind: 'milestone',
              goalId: goal.id,
            };
          })
      )
    );

  const deadlineItems = generalDeadlines.map((dl) => ({
    ...dl,
    kind: 'deadline',
  }));

  return [...milestoneItems, ...deadlineItems]
    .sort((a, b) => (a.sortDate ?? '9999-12-31').localeCompare(b.sortDate ?? '9999-12-31'))
    .slice(0, 5);
}
