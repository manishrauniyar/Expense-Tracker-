"use client";

import type { FormEvent } from "react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

type CategoryFormState = { name: string; icon: string; color: string };

export function CategoryForm({
  form,
  setForm,
  onSubmit
}: {
  form: CategoryFormState;
  setForm: (form: CategoryFormState) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <Card title="Create Category" badge="Custom">
      <form onSubmit={onSubmit} className="grid gap-3 md:grid-cols-[0.8fr_1.5fr_1fr_auto]">
        <Input label="Icon" value={form.icon} onChange={(value) => setForm({ ...form, icon: value })} />
        <Input label="Name" value={form.name} onChange={(value) => setForm({ ...form, name: value })} placeholder="Gym" />
        <label className="block text-sm font-semibold text-slate-300">
          Color
          <input
            type="color"
            value={form.color}
            onChange={(e) => setForm({ ...form, color: e.target.value })}
            className="mt-2 h-12 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-2"
          />
        </label>
        <button className="mt-7 rounded-2xl bg-white px-5 py-3 font-bold text-slate-950">Add</button>
      </form>
    </Card>
  );
}
