"use client";

import Link from "next/link";
import { useAuth } from "@/providers/AuthProvider";

export function TopNav({
  month,
  setMonth,
  onExport,
}: {
  month: string;
  setMonth: (month: string) => void;
  onExport: () => void;
}) {
  const { user, logout } = useAuth();

  return (
    <nav className="mb-8 flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/10 px-4 py-5 shadow-2xl backdrop-blur sm:px-6 md:flex-row md:items-center md:justify-between">
      <div>
        <p className="font-mono text-xs tracking-[4px] text-cyan-300 sm:tracking-[6px]">
          EXPENSE TRACKER
        </p>

        <h1 className="mt-2 text-3xl font-black md:text-5xl">
          Spend
          <span className="bg-linear-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
            Wise
          </span>
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Welcome, {user?.name || "User"}
        </p>
      </div>

      <div className="flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap md:w-auto md:items-center md:justify-end">
        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white sm:w-auto"
        />

        <button
          onClick={onExport}
          className="w-full rounded-2xl bg-linear-to-r from-cyan-400 via-blue-500 to-purple-500 px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:scale-105 sm:w-auto"
        >
          Export CSV
        </button>

        <Link
          href="/analytics"
          className="w-full rounded-2xl border border-cyan-300/20 bg-cyan-300/10 px-5 py-3 text-center text-sm font-bold text-cyan-100 transition hover:bg-cyan-300/20 sm:w-auto"
        >
          Analytics
        </Link>

        <button
          onClick={logout}
          className="w-full rounded-2xl border border-white/10 px-5 py-3 text-sm font-bold text-slate-200 transition hover:bg-white/10 sm:w-auto"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}