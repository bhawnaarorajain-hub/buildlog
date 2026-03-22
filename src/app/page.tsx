"use client";

import { useEffect, useState } from "react";
import { supabase, type BuildLog } from "@/lib/supabase";

function timeAgo(dateStr: string): string {
  const seconds = Math.floor(
    (Date.now() - new Date(dateStr).getTime()) / 1000
  );
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

const AVATAR_GRADIENTS = [
  "from-violet-400 to-indigo-500",
  "from-sky-400 to-cyan-500",
  "from-emerald-400 to-teal-500",
  "from-amber-400 to-orange-500",
  "from-rose-400 to-pink-500",
  "from-fuchsia-400 to-purple-500",
  "from-lime-400 to-green-500",
  "from-blue-400 to-indigo-400",
];

function avatarGradient(name: string): string {
  let hash = 0;
  for (const ch of name) hash = ch.charCodeAt(0) + ((hash << 5) - hash);
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}

export default function Home() {
  const [logs, setLogs] = useState<BuildLog[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [projectLink, setProjectLink] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchLogs();
  }, []);

  async function fetchLogs() {
    const { data, error } = await supabase
      .from("build_logs")
      .select("*")
      .order("created_at", { ascending: false });

    if (data) setLogs(data);
    if (error) setError("Failed to load posts.");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !description.trim()) return;

    setSubmitting(true);
    setError("");

    const { data, error: insertError } = await supabase
      .from("build_logs")
      .insert({
        name: name.trim(),
        description: description.trim(),
        project_link: projectLink.trim() || null,
      })
      .select()
      .single();

    setSubmitting(false);

    if (insertError) {
      setError("Failed to post. Please try again.");
      return;
    }

    if (data) {
      setLogs((prev) => [data, ...prev]);
      setName("");
      setDescription("");
      setProjectLink("");
    }
  }

  const inputClass =
    "w-full bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl px-4 py-3 text-base text-[var(--color-text)] placeholder-[var(--color-text-3)] focus:outline-none focus:border-[var(--color-accent)] transition-colors";

  return (
    <main className="max-w-[680px] mx-auto px-6 py-16 sm:py-24">
      {/* Header */}
      <header className="mb-12">
        <div className="flex items-center gap-3 mb-3">
          {/* Isometric cube icon */}
          <svg
            width="36"
            height="36"
            viewBox="0 0 36 36"
            fill="none"
            className="shrink-0"
          >
            <path d="M18 2L32 10V26L18 34L4 26V10L18 2Z" fill="#f0f0f3" stroke="var(--color-border-hover)" strokeWidth="1" />
            <path d="M18 18L32 10V26L18 34V18Z" fill="#e8e8ec" stroke="var(--color-border-hover)" strokeWidth="1" />
            <path d="M18 18L4 10V26L18 34V18Z" fill="#f5f5f7" stroke="var(--color-border-hover)" strokeWidth="1" />
            <path d="M18 2L32 10L18 18L4 10L18 2Z" fill="white" stroke="var(--color-border-hover)" strokeWidth="1" />
          </svg>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[var(--color-text)]">
            Build Log
          </h1>
        </div>
        <p className="text-[var(--color-text-2)] text-lg tracking-[-0.01em]">
          A public wall for things people shipped.
        </p>
      </header>

      {/* Post form */}
      <form
        onSubmit={handleSubmit}
        className="iso-card bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-6 sm:p-8 mb-12 shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
      >
        <p className="text-sm font-semibold text-[var(--color-text-2)] tracking-wide uppercase mb-5">
          Ship something
        </p>
        <div className="space-y-3">
          <input
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className={inputClass}
          />
          <textarea
            placeholder="What did you ship?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            rows={3}
            className={`${inputClass} resize-none`}
          />
          <input
            type="url"
            placeholder="Project link (optional)"
            value={projectLink}
            onChange={(e) => setProjectLink(e.target.value)}
            className={inputClass}
          />
        </div>

        {error && (
          <p className="mt-3 text-sm text-red-500 font-medium">{error}</p>
        )}

        <button
          type="submit"
          disabled={submitting || !name.trim() || !description.trim()}
          className="mt-6 w-full bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] disabled:opacity-30 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-[980px] transition-all text-[15px] tracking-[-0.01em] cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
        >
          {submitting ? "Posting..." : "Ship it"}
        </button>
      </form>

      {/* Feed */}
      <div className="space-y-3">
        {logs.length === 0 && (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[var(--color-surface-2)] mb-4">
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <path d="M14 2L26 8V20L14 28L2 20V8L14 2Z" fill="var(--color-surface-3)" stroke="var(--color-border-hover)" strokeWidth="1" />
                <path d="M14 14L26 8V20L14 28V14Z" fill="var(--color-surface-2)" stroke="var(--color-border-hover)" strokeWidth="1" />
              </svg>
            </div>
            <p className="text-[var(--color-text-3)] text-sm">
              No posts yet. Be the first to ship something.
            </p>
          </div>
        )}

        {logs.map((log) => (
          <article
            key={log.id}
            className="feed-item animate-in iso-card bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
          >
            <div className="flex gap-4">
              {/* Avatar */}
              <div
                className={`bg-gradient-to-br ${avatarGradient(log.name)} w-10 h-10 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0 shadow-sm`}
              >
                {getInitials(log.name)}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="font-semibold text-[var(--color-text)] tracking-[-0.01em]">
                    {log.name}
                  </span>
                  <span className="text-xs text-[var(--color-text-3)] font-medium">
                    {timeAgo(log.created_at)}
                  </span>
                </div>

                <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--color-text-2)] whitespace-pre-wrap break-words">
                  {log.description}
                </p>

                {log.project_link && (
                  <a
                    href={log.project_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 mt-3 text-[13px] font-medium text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] transition-colors"
                  >
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                      />
                    </svg>
                    View Project
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Footer */}
      <footer className="mt-16 pt-8 border-t border-[var(--color-border)] text-center">
        <p className="text-xs text-[var(--color-text-3)]">
          Built with shipping energy
        </p>
      </footer>
    </main>
  );
}
