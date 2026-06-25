"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useAuth } from "@/providers/AuthProvider";

export function AuthCard({ mode }: { mode: "login" | "signup" }) {
  const { login, signup } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "login") {
        await login({ email: form.email, password: form.password });
      } else {
        await signup(form);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  const isLogin = mode === "login";

  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <section className="w-full max-w-md overflow-hidden rounded-[2rem] border border-white/10 bg-white/10 shadow-2xl backdrop-blur-xl">

        <form onSubmit={handleSubmit} className="p-6 md:p-10">
          <div className="mb-8">
            <p className="font-mono text-xs tracking-[5px] text-cyan-300">{isLogin ? "WELCOME BACK" : "CREATE ACCOUNT"}</p>
            <h2 className="mt-3 text-3xl font-black text-white md:text-4xl">
              {isLogin ? "Login to SpendWise" : "Signup for SpendWise"}
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              {isLogin ? "Use demo@spendwise.com / 123456 after seed." : "Signup creates your private default categories."}
            </p>
          </div>

          {error && <div className="mb-5 rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">{error}</div>}

          <div className="space-y-4">
            {!isLogin && (
              <label className="block text-sm font-semibold text-slate-300">
                Name
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Manish Rauniyar"
                  className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white placeholder:text-slate-500"
                />
              </label>
            )}

            <label className="block text-sm font-semibold text-slate-300">
              Email
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="demo@spendwise.com"
                className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white placeholder:text-slate-500"
              />
            </label>

            <label className="block text-sm font-semibold text-slate-300">
              Password
              <input
                required
                minLength={6}
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white placeholder:text-slate-500"
              />
            </label>
          </div>

          <button
            disabled={loading}
            className="mt-6 w-full rounded-2xl bg-linear-to-r from-cyan-400 via-blue-500 to-purple-500 px-5 py-3 font-bold text-white shadow-xl transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Please wait..." : isLogin ? "Login" : "Create Account"}
          </button>

          <p className="mt-6 text-center text-sm text-slate-400">
            {isLogin ? "New here?" : "Already have an account?"} {" "}
            <Link href={isLogin ? "/signup" : "/login"} className="font-bold text-cyan-300">
              {isLogin ? "Create account" : "Login"}
            </Link>
          </p>
        </form>
      </section>
    </main>
  );
}
