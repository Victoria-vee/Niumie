import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faListCheck,
  faRepeat,
  faBullseye,
} from '@fortawesome/free-solid-svg-icons';

export default function OverviewCards({
  tasksRemaining,
  habitsCompleted,
  totalHabits,
  activeGoalsCount,
  onOpenGoals,
}) {
  const cards = [
    {
      id: 'remaining',
      label: 'Tasks remaining',
      value: tasksRemaining,
      icon: faListCheck,
    },
    {
      id: 'habits',
      label: 'Habits completed',
      value: `${habitsCompleted}/${totalHabits}`,
      icon: faRepeat,
    },
    {
      id: 'goals',
      label: 'Active goals',
      value: activeGoalsCount,
      icon: faBullseye,
      onClick: onOpenGoals,
    },
  ];

  return (
    <section aria-label="Productivity summary">
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        {cards.map((card) => {
          const content = (
            <>
              <div className="text-left">
                <p className="text-[0.8125rem] text-dusty-grape">{card.label}</p>
                <p className="mt-1 font-heading text-2xl font-semibold leading-none tracking-[-0.025em] text-space-indigo tabular-nums">
                  {card.value}
                </p>
              </div>
              <FontAwesomeIcon
                icon={card.icon}
                className="text-sm text-lilac-ash"
                aria-hidden="true"
              />
            </>
          );

          if (card.onClick) {
            return (
              <button
                key={card.id}
                type="button"
                onClick={card.onClick}
                aria-label={`View ${card.value} active goals`}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-border-soft bg-white px-5 py-4 transition-colors hover:border-space-indigo/50 hover:bg-parchment-light/60 cursor-pointer"
              >
                {content}
              </button>
            );
          }

          return (
            <article
              key={card.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-border-soft bg-white px-5 py-4"
            >
              {content}
            </article>
          );
        })}
      </div>
    </section>
  );
}
