export default function UpcomingDeadlines({ deadlines }) {
  return (
    <section
      aria-labelledby="deadlines-heading"
      className="rounded-xl border border-border-soft bg-white"
    >
      <div className="flex items-center justify-between border-b border-border-soft px-5 py-4">
        <h2
          id="deadlines-heading"
          className="font-heading text-base font-semibold tracking-[-0.015em] text-space-indigo sm:text-[1.0625rem]"
        >
          Upcoming Deadlines
        </h2>
      </div>

      {deadlines.length === 0 ? (
        <div className="px-5 py-8 text-center text-xs text-lilac-ash">
          No upcoming deadlines scheduled.
        </div>
      ) : (
        <ul className="divide-y divide-border-soft/70">
          {deadlines.map((item) => (
            <li key={item.id} className="flex items-center gap-3.5 px-5 py-3.5">
              <div
                className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg border border-border-soft bg-parchment text-space-indigo"
                aria-hidden="true"
              >
                <span className="font-heading text-[0.625rem] font-medium uppercase leading-none tracking-[0.06em] text-dusty-grape">
                  {item.month}
                </span>
                <span className="mt-1 font-heading text-sm font-semibold leading-none tabular-nums">
                  {item.day}
                </span>
              </div>

              <div className="min-w-0 flex-1 text-left">
                <p className="truncate text-sm text-space-indigo">{item.title}</p>
                <p className="mt-0.5 truncate text-xs text-lilac-ash">
                  <span className="sr-only">
                    {item.month} {item.day} —{' '}
                  </span>
                  {item.context}
                </p>
              </div>

              <span className="shrink-0 text-xs text-dusty-grape whitespace-nowrap">
                {item.relative}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
