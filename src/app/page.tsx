"use client";

import { useState } from "react";
import Link from "next/link";

const PROJECTS = ["ABC", "VBC", "Antigravity"];

export default function LandingPage() {
  const [email, setEmail] = useState("");
  const [project, setProject] = useState(PROJECTS[0]);
  const [status, setStatus] = useState<{
    type: "success" | "error" | "idle";
    message: string;
  }>({ type: "idle", message: "" });
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: "idle", message: "" });

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          project,
          source: window.location.hostname,
        }),
      });

      const data = await res.json();

      setStatus({
        type: data.success ? "success" : "error",
        message: data.message,
      });

      if (data.success) setEmail("");
    } catch {
      setStatus({
        type: "error",
        message: "Something went wrong. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#050505] relative overflow-hidden">
      {/* Subtle gradient background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-gradient-to-b from-violet-500/[0.07] via-fuchsia-500/[0.03] to-transparent rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5 max-w-4xl mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
            <svg
              className="w-4 h-4 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4.5 12.75l7.5-7.5 7.5 7.5m-15 6l7.5-7.5 7.5 7.5"
              />
            </svg>
          </div>
          <span className="text-white font-semibold">Antigravity</span>
        </div>
        <Link
          href="/admin/login"
          className="text-neutral-500 hover:text-neutral-300 text-sm transition-colors"
        >
          Admin
        </Link>
      </header>

      {/* Hero */}
      <main className="relative z-10 px-6 pt-16 sm:pt-24 pb-20 max-w-4xl mx-auto">
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-violet-500/10 border border-violet-500/20 rounded-full text-violet-400 text-xs mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
            Now accepting demo requests
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold text-white leading-tight tracking-tight mb-4">
            Centralized waitlist for{" "}
            <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              indie projects
            </span>
          </h1>

          <p className="text-neutral-400 text-base sm:text-lg mb-10 max-w-lg mx-auto leading-relaxed">
            Collect demo requests from multiple products into a single hub.
            No noise, just signups.
          </p>

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
          >
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="flex-1 px-4 py-3 bg-neutral-900/80 border border-neutral-800 rounded-xl text-white placeholder:text-neutral-600 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-500/40 transition-all text-sm"
            />
            <select
              value={project}
              onChange={(e) => setProject(e.target.value)}
              className="px-4 py-3 bg-neutral-900/80 border border-neutral-800 rounded-xl text-neutral-300 focus:outline-none focus:ring-2 focus:ring-violet-500/40 cursor-pointer text-sm"
            >
              {PROJECTS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={submitting || !email}
              className="px-6 py-3 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              {submitting ? "Sending…" : "Join Waitlist"}
            </button>
          </form>

          {/* Status Message */}
          {status.type !== "idle" && (
            <p
              className={`mt-4 text-sm ${status.type === "success"
                  ? "text-green-400"
                  : "text-red-400"
                }`}
            >
              {status.message}
            </p>
          )}
        </div>

        {/* Features */}
        <div className="grid sm:grid-cols-3 gap-4 mt-20 max-w-2xl mx-auto">
          <FeatureCard
            icon={
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
              </svg>
            }
            title="Rate Limited"
            desc="Built-in spam protection limits requests per email."
          />
          <FeatureCard
            icon={
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
              </svg>
            }
            title="Auto Emails"
            desc="Confirmation emails sent automatically to each user."
          />
          <FeatureCard
            icon={
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5m.75-9l3-3 2.148 2.148A12.061 12.061 0 0116.5 7.605" />
              </svg>
            }
            title="Dashboard"
            desc="Track all requests with filters, search, and CSV export."
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 text-center text-neutral-600 text-xs pb-8">
        © {new Date().getFullYear()} Antigravity · Built for indie makers
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="bg-neutral-900/40 border border-neutral-800/50 rounded-xl p-5 text-center">
      <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-violet-500/10 text-violet-400 mb-3">
        {icon}
      </div>
      <h3 className="text-sm font-medium text-white mb-1">{title}</h3>
      <p className="text-xs text-neutral-500 leading-relaxed">{desc}</p>
    </div>
  );
}
