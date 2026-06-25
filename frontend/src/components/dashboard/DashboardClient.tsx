"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/providers/AuthProvider";
import type { Analytics, Budget, Category, Transaction, TransactionFormState } from "@/types";
import { AnalyticsCharts } from "./AnalyticsCharts";
import { BudgetPanel } from "./BudgetPanel";
import { CategoryForm } from "./CategoryForm";
// import { FeatureGrid } from "./FeatureGrid";
import { StatsGrid } from "./StatsGrid";
import { TopNav } from "./TopNav";
import { TransactionForm } from "./TransactionForm";
import { TransactionsTable } from "./TransactionsTable";

const today = new Date().toISOString().slice(0, 10);
const currentMonth = new Date().toISOString().slice(0, 7);

const emptyForm: TransactionFormState = {
  title: "",
  amount: "",
  type: "EXPENSE",
  categoryId: "",
  paymentMethod: "UPI",
  date: today,
  note: ""
};

export function DashboardClient() {
  const { loading: authLoading } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [month, setMonth] = useState(currentMonth);
  const [filter, setFilter] = useState({ q: "", type: "", categoryId: "" });
  const [form, setForm] = useState<TransactionFormState>(emptyForm);
  const [categoryForm, setCategoryForm] = useState({ name: "", icon: "💸", color: "#6366f1" });
  const [budgetForm, setBudgetForm] = useState({ categoryId: "", limit: "" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function loadData() {
    setLoading(true);
    const query = new URLSearchParams();
    if (filter.q) query.set("q", filter.q);
    if (filter.type) query.set("type", filter.type);
    if (filter.categoryId) query.set("categoryId", filter.categoryId);

    try {
      const [categoryData, transactionData, analyticsData, budgetData] = await Promise.all([
        api<Category[]>("/categories"),
        api<Transaction[]>(`/transactions?${query.toString()}`),
        api<Analytics>(`/analytics/summary?month=${month}`),
        api<Budget[]>(`/budgets?month=${month}`)
      ]);
      setCategories(categoryData);
      setTransactions(transactionData);
      setAnalytics(analyticsData);
      setBudgets(budgetData);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to load data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!authLoading) loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, month, filter.type, filter.categoryId]);

  const filteredTransactionTotal = useMemo(
    () => transactions.reduce((sum, item) => sum + Number(item.amount), 0),
    [transactions]
  );

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    const payload = {
      ...form,
      amount: Number(form.amount),
      categoryId: form.categoryId || null,
      date: new Date(form.date).toISOString()
    };

    try {
      if (editingId) {
        await api(`/transactions/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload)
        });
        setMessage("Transaction updated successfully ✅");
      } else {
        await api("/transactions", {
          method: "POST",
          body: JSON.stringify(payload)
        });
        setMessage("Transaction added successfully ✅");
      }
      setForm(emptyForm);
      setEditingId(null);
      await loadData();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed");
    }
  }

  async function handleDelete(id: string) {
    try {
      await api(`/transactions/${id}`, { method: "DELETE" });
      setMessage("Transaction deleted 🗑️");
      await loadData();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Delete failed");
    }
  }

  function handleEdit(item: Transaction) {
    setEditingId(item.id);
    setForm({
      title: item.title,
      amount: String(item.amount),
      type: item.type,
      categoryId: item.category?.id || "",
      paymentMethod: item.paymentMethod,
      date: item.date.slice(0, 10),
      note: item.note || ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleCategory(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      await api("/categories", {
        method: "POST",
        body: JSON.stringify(categoryForm)
      });
      setCategoryForm({ name: "", icon: "💸", color: "#6366f1" });
      setMessage("Category created ✅");
      await loadData();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Category failed");
    }
  }

  async function handleBudget(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      await api("/budgets", {
        method: "POST",
        body: JSON.stringify({ month, categoryId: budgetForm.categoryId, limit: Number(budgetForm.limit) })
      });
      setBudgetForm({ categoryId: "", limit: "" });
      setMessage("Budget saved ✅");
      await loadData();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Budget failed");
    }
  }

  function exportCSV() {
    const header = ["Title", "Amount", "Type", "Category", "Payment", "Date", "Note"];
    const rows = transactions.map((t) => [
      t.title,
      t.amount,
      t.type,
      t.category?.name || "Uncategorized",
      t.paymentMethod,
      t.date.slice(0, 10),
      t.note || ""
    ]);
    const csv = [header, ...rows].map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `expense-report-${month}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (authLoading) {
    return <main className="grid min-h-screen place-items-center text-slate-300">Loading secure dashboard...</main>;
  }

  return (
    <main className="min-h-screen px-4 py-6 md:px-10 lg:px-16">
      <section className="mx-auto max-w-7xl">
        <TopNav month={month} setMonth={setMonth} onExport={exportCSV} />

        {message && (
          <div className="mb-6 rounded-2xl border border-cyan-300/20 bg-cyan-300/10 px-5 py-3 text-sm text-cyan-100">
            {message}
          </div>
        )}

        <StatsGrid analytics={analytics} />

        <section className="mt-6 grid gap-6 xl:grid-cols-[0.95fr_1.45fr]">
          <div className="space-y-6">
            <TransactionForm
              categories={categories}
              form={form}
              editingId={editingId}
              setForm={setForm}
              onSubmit={handleSubmit}
              onCancel={cancelEdit}
            />
            <CategoryForm form={categoryForm} setForm={setCategoryForm} onSubmit={handleCategory} />
            <BudgetPanel
              categories={categories}
              analytics={analytics}
              budgets={budgets}
              form={budgetForm}
              setForm={setBudgetForm}
              onSubmit={handleBudget}
            />
          </div>

          <div className="space-y-6">
            {/* <AnalyticsCharts analytics={analytics} /> */}
            <TransactionsTable
              transactions={transactions}
              categories={categories}
              filter={filter}
              setFilter={setFilter}
              filteredTransactionTotal={filteredTransactionTotal}
              loading={loading}
              onSearch={loadData}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </div>
        </section>
      </section>
    </main>
  );
}
