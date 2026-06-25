"use client";

import { Card } from "@/components/ui/Card";
import { money } from "@/lib/format";
import type { Category, Transaction } from "@/types";

export function TransactionsTable({
  transactions,
  categories,
  filter,
  setFilter,
  filteredTransactionTotal,
  loading,
  onSearch,
  onEdit,
  onDelete
}: {
  transactions: Transaction[];
  categories: Category[];
  filter: { q: string; type: string; categoryId: string };
  setFilter: (filter: { q: string; type: string; categoryId: string }) => void;
  filteredTransactionTotal: number;
  loading: boolean;
  onSearch: () => void;
  onEdit: (item: Transaction) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <Card  title="Transactions" badge={`${transactions.length} rows`}>
      <div className="mb-5 grid gap-3 md:grid-cols-4">
        <input
          value={filter.q}
          onChange={(e) => setFilter({ ...filter, q: e.target.value })}
          onKeyDown={(e) => e.key === "Enter" && onSearch()}
          placeholder="Search title, note, payment"
          className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white placeholder:text-slate-500 md:col-span-2"
        />
        <select
          value={filter.type}
          onChange={(e) => setFilter({ ...filter, type: e.target.value })}
          className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white"
        >
          <option value="">All Type</option>
          <option value="INCOME">Income</option>
          <option value="EXPENSE">Expense</option>
        </select>
        <select
          value={filter.categoryId}
          onChange={(e) => setFilter({ ...filter, categoryId: e.target.value })}
          className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white"
        >
          <option value="">All Category</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
          ))}
        </select>
      </div>

      <div className="mb-4 flex items-center justify-between text-sm text-slate-400">
        <span>Filtered total: {money(filteredTransactionTotal)}</span>
        <button onClick={onSearch} className="rounded-xl border border-white/10 px-3 py-2 text-white">Search</button>
      </div>

      <div className="overflow-hidden rounded-3xl border border-white/10">
        <div className="hidden grid-cols-[1.3fr_1fr_1fr_1fr_1fr] bg-white/10 px-5 py-3 text-xs font-bold uppercase tracking-[2px] text-slate-400 md:grid">
          <span>Details</span><span>Category</span><span>Date</span><span>Amount</span><span>Action</span>
        </div>
        {loading ? (
          <p className="p-6 text-center text-slate-400">Loading...</p>
        ) : transactions.length === 0 ? (
          <p className="p-6 text-center text-slate-400">No transactions found.</p>
        ) : (
          transactions.map((item) => (
            <div key={item.id} className="grid gap-3 border-t border-white/10 px-5 py-4 text-sm md:grid-cols-[1.3fr_1fr_1fr_1fr_1fr] md:items-center">
              <div>
                <p className="font-bold text-white">{item.title}</p>
                <p className="text-xs text-slate-500">{item.paymentMethod} {item.note ? `• ${item.note}` : ""}</p>
              </div>
              <div className="text-slate-300">{item.category?.icon || "💸"} {item.category?.name || "Uncategorized"}</div>
              <div className="text-slate-400">{item.date.slice(0, 10)}</div>
              <div className={item.type === "INCOME" ? "font-black text-emerald-300" : "font-black text-rose-300"}>
                {item.type === "INCOME" ? "+" : "-"}{money(item.amount)}
              </div>
              <div className="flex gap-2">
                <button onClick={() => onEdit(item)} className="rounded-xl bg-white px-3 py-2 text-xs font-bold text-slate-950">Edit</button>
                <button onClick={() => onDelete(item.id)} className="rounded-xl border border-rose-400/30 px-3 py-2 text-xs font-bold text-rose-200">Delete</button>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
