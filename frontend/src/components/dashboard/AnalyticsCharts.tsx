import { Card } from "@/components/ui/Card";
import { money } from "@/lib/format";
import type { Analytics } from "@/types";

export function AnalyticsCharts({ analytics }: { analytics: Analytics | null }) {
  const byCategory = analytics?.byCategory || [];
  const daily = analytics?.daily || [];

  const totalExpense = analytics?.expense || 0;
  const totalIncome = analytics?.income || 0;
  const savingsRate = analytics?.savingsRate || 0;

  const topCategories = byCategory.slice(0, 5);
  const visibleDays = daily.slice(-7);

  const maxDaily = Math.max(
    ...visibleDays.map((d) => Math.max(d.income, d.expense)),
    1
  );

  const radius = 44;
  const circumference = 2 * Math.PI * radius;

  let usedOffset = 0;

  const donutSegments = topCategories.map((item) => {
    const percent = totalExpense ? (item.total / totalExpense) * 100 : 0;
    const dash = (percent / 100) * circumference;

    const segment = {
      ...item,
      percent,
      dash,
      offset: usedOffset,
    };

    usedOffset += dash;
    return segment;
  });

  return (
    <Card title="Spending Analytics" badge="Modern Chart">
      <div className="grid w-full gap-4 lg:gap-6 xl:grid-cols-2">
        {/* Expense Split */}
        <section className="w-full rounded-3xl border border-white/10 bg-slate-950/60 p-4 shadow-xl sm:p-5">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-black text-white sm:text-lg">
                Expense Split
              </h3>
              <p className="text-xs text-slate-500">Top spending categories</p>
            </div>

            <span className="w-fit rounded-full bg-cyan-300/10 px-3 py-1 text-xs font-bold text-cyan-200">
              {money(totalExpense)}
            </span>
          </div>

          <div className="grid w-full gap-5 md:grid-cols-[180px_1fr] md:items-center lg:grid-cols-1 2xl:grid-cols-[200px_1fr]">
            {/* Donut */}
            <div className="relative mx-auto aspect-square w-full max-w-[150px] sm:max-w-[180px] md:max-w-[170px]">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="16"
                />

                {donutSegments.map((item) => (
                  <circle
                    key={item.name}
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="none"
                    stroke={item.color}
                    strokeWidth="16"
                    strokeDasharray={`${item.dash} ${circumference - item.dash}`}
                    strokeDashoffset={-item.offset}
                    strokeLinecap="round"
                  />
                ))}
              </svg>

              <div className="absolute inset-0 grid place-items-center text-center">
                <div className="px-2">
                  <p className="text-[10px] text-slate-400">Expense</p>
                  <h2 className="text-base font-black text-white sm:text-xl">
                    {money(totalExpense)}
                  </h2>
                </div>
              </div>
            </div>

            {/* Category List */}
            <div className="w-full space-y-3 overflow-hidden">
              {topCategories.map((item) => {
                const percent = totalExpense
                  ? Math.round((item.total / totalExpense) * 100)
                  : 0;

                return (
                  <div
                    key={item.name}
                    className="w-full rounded-2xl border border-white/10 bg-white/5 p-3 transition hover:bg-white/10"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-lg"
                          style={{ background: `${item.color}30` }}
                        >
                          {item.icon}
                        </span>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-white sm:text-base">
                            {item.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {percent}% of expense
                          </p>
                        </div>
                      </div>

                      <p className="shrink-0 text-sm font-black text-slate-200">
                        {money(item.total)}
                      </p>
                    </div>

                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(percent, 100)}%`,
                          background: item.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}

              {topCategories.length === 0 && (
                <p className="rounded-2xl bg-white/5 p-5 text-center text-sm text-slate-400">
                  No expense data yet.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Daily Flow */}
        <section className="w-full rounded-3xl border border-white/10 bg-slate-950/60 p-4 shadow-xl sm:p-5">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-black text-white sm:text-lg">
                Daily Flow
              </h3>
              <p className="text-xs text-slate-500">
                Last 7 days income vs expense
              </p>
            </div>

            <div className="flex flex-wrap gap-3 text-xs text-slate-400">
              <span>🟢 Income</span>
              <span>🔴 Expense</span>
            </div>
          </div>

          <div className="w-full rounded-3xl bg-black/20 p-3 sm:p-4">
            <div className="grid h-60 grid-cols-7 items-end gap-2 sm:h-72 sm:gap-3">
              {visibleDays.map((day) => {
                const incomeHeight = Math.max(
                  (day.income / maxDaily) * 100,
                  day.income ? 8 : 0
                );

                const expenseHeight = Math.max(
                  (day.expense / maxDaily) * 100,
                  day.expense ? 8 : 0
                );

                return (
                  <div
                    key={day.day}
                    className="flex h-full flex-col items-center justify-end gap-2"
                  >
                    <div className="flex h-44 w-full items-end justify-center gap-1 sm:h-52">
                      <div className="relative h-full w-2 rounded-full bg-white/5 sm:w-3">
                        <div
                          className="absolute bottom-0 w-full rounded-full bg-linear-to-t from-emerald-500 to-emerald-300"
                          style={{ height: `${incomeHeight}%` }}
                          title={`Income: ${money(day.income)}`}
                        />
                      </div>

                      <div className="relative h-full w-2 rounded-full bg-white/5 sm:w-3">
                        <div
                          className="absolute bottom-0 w-full rounded-full bg-linear-to-t from-rose-500 to-pink-300"
                          style={{ height: `${expenseHeight}%` }}
                          title={`Expense: ${money(day.expense)}`}
                        />
                      </div>
                    </div>

                    <span className="text-[9px] font-bold text-slate-500 sm:text-[10px]">
                      {day.day}
                    </span>
                  </div>
                );
              })}

              {visibleDays.length === 0 && (
                <p className="col-span-7 m-auto text-sm text-slate-400">
                  Add transactions to see daily chart.
                </p>
              )}
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <MiniStat label="Income" value={money(totalIncome)} />
            <MiniStat label="Expense" value={money(totalExpense)} />
            <MiniStat label="Savings" value={`${savingsRate}%`} />
          </div>
        </section>
      </div>
    </Card>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:bg-white/10">
      <p className="text-xs text-slate-500">{label}</p>
      <h4 className="mt-2 break-words text-base font-black text-white sm:text-lg">
        {value}
      </h4>
    </div>
  );
}