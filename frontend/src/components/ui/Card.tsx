import type { ReactNode } from "react";

export function Card({ title, badge, children }: { title: string; badge: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/10 p-5 shadow-2xl backdrop-blur-xl md:p-6">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 className="text-xl font-black text-white">{title}</h2>
        <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs font-bold text-cyan-200">{badge}</span>
      </div>
      {children}
    </section>
  );
}
