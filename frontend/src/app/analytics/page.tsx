"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { AnalyticsCharts } from "@/components/dashboard/AnalyticsCharts";
import type { Analytics } from "@/types";

const currentMonth = new Date().toISOString().slice(0, 7);

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [month, setMonth] = useState(currentMonth);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAnalytics() {
    try {
      setLoading(true);
      setError("");

      const data = await api<Analytics>(`/analytics/summary?month=${month}`);
      setAnalytics(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnalytics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month]);

  return (
    <main className="min-h-screen overflow-x-hidden px-3 py-4 sm:px-5 sm:py-6 md:px-8 lg:px-12 xl:px-16">
      <section className="mx-auto w-full max-w-7xl">
        <nav className="mb-5 flex flex-col gap-5 rounded-3xl border border-white/10 bg-white/10 px-4 py-5 shadow-2xl backdrop-blur sm:mb-6 sm:px-6 md:mb-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="font-mono text-[10px] tracking-[3px] text-cyan-300 sm:text-xs sm:tracking-[5px] md:tracking-[6px]">
              ANALYTICS SCREEN
            </p>

            <h1 className="mt-2 break-words text-3xl font-black leading-tight text-white sm:text-4xl md:text-5xl">
              Spending{" "}
              <span className="bg-linear-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                Analytics
              </span>
            </h1>

            <p className="mt-2 max-w-xl text-sm text-slate-400">
              Track category spending, daily flow, income, expense and savings.
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap lg:w-auto lg:items-center lg:justify-end">
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50 sm:w-auto"
            />

            <Link
              href="/dashboard"
              className="w-full rounded-2xl border border-white/10 px-5 py-3 text-center text-sm font-bold text-white transition hover:bg-white/10 sm:w-auto"
            >
              Back Dashboard
            </Link>
          </div>
        </nav>

        {error && (
          <div className="mb-5 rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100 sm:mb-6 sm:px-5">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-3xl border border-white/10 bg-white/10 p-8 text-center text-sm text-slate-400 shadow-2xl backdrop-blur sm:p-10">
            Loading analytics...
          </div>
        ) : (
          <div className="w-full overflow-hidden">
            <AnalyticsCharts analytics={analytics} />
          </div>
        )}
      </section>
    </main>
  );
}