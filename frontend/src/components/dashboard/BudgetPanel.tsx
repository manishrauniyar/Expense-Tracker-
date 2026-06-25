"use client";

import type { FormEvent } from "react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { money } from "@/lib/format";
import type { Analytics, Budget, Category } from "@/types";

type BudgetFormState = { categoryId: string; limit: string };

export function BudgetPanel({
  categories,
  analytics,
  budgets,
  form,
  setForm,
  onSubmit
}: {
  categories: Category[];
  analytics: Analytics | null;
  budgets: Budget[];
  form: BudgetFormState;
  setForm: (form: BudgetFormState) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <Card title="Monthly Budget" badge="Limit">
      <form onSubmit={onSubmit} className="grid gap-3 md:grid-cols-[1.3fr_1fr_auto]">
        <Select label="Category" value={form.categoryId} onChange={(value) => setForm({ ...form, categoryId: value })}>
          <option value="">Select category</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
          ))}
        </Select>
        <Input label="Limit" type="number" value={form.limit} onChange={(value) => setForm({ ...form, limit: value })} placeholder="5000" />
        <button className="mt-7 rounded-2xl bg-white px-5 py-3 font-bold text-slate-950">Save</button>
      </form>

      <div className="mt-5 space-y-3">
        {(analytics?.budgetProgress || []).map((budget) => (
          <div key={budget.id} className="rounded-2xl bg-slate-950/60 p-4">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span>{budget.category.icon} {budget.category.name}</span>
              <span>{money(budget.spent)} / {money(budget.limit)}</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-slate-800">
              <div className="h-full rounded-full bg-linear-to-r from-cyan-400 to-purple-500" style={{ width: `${Math.min(budget.percentage, 100)}%` }} />
            </div>
            <p className="mt-2 text-xs text-slate-400">{budget.percentage}% used • {money(budget.remaining)} remaining</p>
          </div>
        ))}
        {budgets.length === 0 && <p className="text-sm text-slate-400">No budget added for this month.</p>}
      </div>
    </Card>
  );
}
