import type { Analytics } from "@/types";
import { money } from "@/lib/format";

function StatCard({ title, value, subtitle, icon }: { title: string; value: string; subtitle: string; icon: string }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/10 p-6 shadow-xl backdrop-blur transition hover:scale-[1.02]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-400">{title}</p>
          <h2 className="mt-3 text-2xl font-black text-white">{value}</h2>
          <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
        </div>
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-950/70 text-2xl">{icon}</span>
      </div>
    </div>
  );
}

export function StatsGrid({ analytics }: { analytics: Analytics | null }) {
  return (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <StatCard title="Income" value={money(analytics?.income || 0)} subtitle="This month" icon="📈" />
      <StatCard title="Expense" value={money(analytics?.expense || 0)} subtitle="Money spent" icon="📉" />
      <StatCard title="Balance" value={money(analytics?.balance || 0)} subtitle="Income - Expense" icon="💰" />
      <StatCard title="Savings Rate" value={`${analytics?.savingsRate || 0}%`} subtitle={`${analytics?.transactionCount || 0} transactions`} icon="🎯" />
    </section>
  );
}
