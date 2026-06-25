"use client";

import type { FormEvent } from "react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import type { Category, TransactionFormState, TransactionType } from "@/types";

type Props = {
  categories: Category[];
  form: TransactionFormState;
  editingId: string | null;
  setForm: (form: TransactionFormState) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
};

export function TransactionForm({ categories, form, editingId, setForm, onSubmit, onCancel }: Props) {
  return (
    <Card title={editingId ? "Update Transaction" : "Add Transaction"} badge="CRUD">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid gap-3 md:grid-cols-2">
          <Input label="Title" value={form.title} onChange={(value) => setForm({ ...form, title: value })} placeholder="Lunch, salary, rent" />
          <Input label="Amount" type="number" value={form.amount} onChange={(value) => setForm({ ...form, amount: value })} placeholder="500" />
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <Select label="Type" value={form.type} onChange={(value) => setForm({ ...form, type: value as TransactionType })}>
            <option value="EXPENSE">Expense</option>
            <option value="INCOME">Income</option>
          </Select>
          <Select label="Category" value={form.categoryId} onChange={(value) => setForm({ ...form, categoryId: value })}>
            <option value="">Uncategorized</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
            ))}
          </Select>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <Select label="Payment" value={form.paymentMethod} onChange={(value) => setForm({ ...form, paymentMethod: value })}>
            <option>UPI</option>
            <option>Cash</option>
            <option>Card</option>
            <option>Net Banking</option>
            <option>Wallet</option>
          </Select>
          <Input label="Date" type="date" value={form.date} onChange={(value) => setForm({ ...form, date: value })} />
        </div>

        <label className="block text-sm font-semibold text-slate-300">
          Note
          <textarea
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            placeholder="Optional note"
            className="mt-2 min-h-24 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white placeholder:text-slate-500"
          />
        </label>

        <div className="flex gap-3">
          <button className="flex-1 rounded-2xl bg-linear-to-r from-cyan-400 via-blue-500 to-purple-500 px-5 py-3 font-bold text-white shadow-xl transition hover:scale-[1.02]">
            {editingId ? "Save Changes" : "Add Transaction"}
          </button>
          {editingId && (
            <button type="button" onClick={onCancel} className="rounded-2xl border border-white/10 px-5 py-3 font-bold text-slate-200">
              Cancel
            </button>
          )}
        </div>
      </form>
    </Card>
  );
}
