"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Icon, { type IconName } from "@/components/Icon";

type SearchResult = {
  type: "lead" | "company" | "contact" | "deal" | "task";
  id: string;
  title: string;
  subtitle?: string;
  href: string;
};

const QUICK_ACTIONS: { label: string; href: string; icon: IconName }[] = [
  { label: "New Lead", href: "/leads/new", icon: "leads" },
  { label: "New Company", href: "/companies/new", icon: "company" },
  { label: "New Contact", href: "/contacts/new", icon: "contact" },
  { label: "New Deal", href: "/deals/new", icon: "deal" },
  { label: "New Task", href: "/tasks/new", icon: "task" },
  { label: "Go to Pipeline", href: "/deals?view=kanban", icon: "deal" },
  { label: "Go to My Work", href: "/my-work", icon: "sparkle" },
  { label: "Go to Reports", href: "/reports", icon: "report" },
];

const TYPE_ICON: Record<SearchResult["type"], IconName> = {
  lead: "leads",
  company: "company",
  contact: "contact",
  deal: "deal",
  task: "task",
};

export default function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (open) {
      setQ("");
      setResults([]);
      setActiveIdx(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(async () => {
      const trimmed = q.trim();
      if (!trimmed) {
        setResults([]);
        return;
      }
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
        const data: SearchResult[] = await res.json();
        setResults(data);
        setActiveIdx(0);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 120);
    return () => clearTimeout(t);
  }, [q, open]);

  const items: ({ kind: "result"; r: SearchResult } | { kind: "action"; a: typeof QUICK_ACTIONS[number] })[] =
    q.trim()
      ? results.map((r) => ({ kind: "result" as const, r }))
      : QUICK_ACTIONS.map((a) => ({ kind: "action" as const, a }));

  function go(idx: number) {
    const item = items[idx];
    if (!item) return;
    onClose();
    router.push(item.kind === "result" ? item.r.href : item.a.href);
  }

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-xl bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100">
          <Icon name="search" size={18} className="text-slate-400" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActiveIdx((i) => Math.min(i + 1, items.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActiveIdx((i) => Math.max(i - 1, 0));
              } else if (e.key === "Enter") {
                e.preventDefault();
                go(activeIdx);
              }
            }}
            placeholder="Search leads, companies, contacts, deals…"
            className="flex-1 bg-transparent outline-none text-sm placeholder:text-slate-400"
          />
          <span className="kbd">esc</span>
        </div>

        <div className="max-h-[55vh] overflow-y-auto py-1">
          {q.trim() === "" && (
            <div className="px-4 py-2 text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Quick actions
            </div>
          )}
          {q.trim() !== "" && (
            <div className="px-4 py-2 text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              {loading ? "Searching…" : `${results.length} result${results.length === 1 ? "" : "s"}`}
            </div>
          )}

          {items.length === 0 && q.trim() !== "" && !loading && (
            <div className="px-4 py-8 text-center text-sm text-slate-400">
              No matches for &quot;{q}&quot;
            </div>
          )}

          {items.map((item, i) => {
            const active = i === activeIdx;
            if (item.kind === "result") {
              const r = item.r;
              return (
                <button
                  key={r.type + r.id}
                  onClick={() => go(i)}
                  onMouseEnter={() => setActiveIdx(i)}
                  className={`w-full flex items-center gap-3 px-4 py-2 text-left transition ${
                    active ? "bg-brand-50" : "hover:bg-slate-50"
                  }`}
                >
                  <span className="h-7 w-7 rounded-md bg-slate-100 text-slate-600 grid place-items-center shrink-0">
                    <Icon name={TYPE_ICON[r.type]} size={14} />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-800 truncate">{r.title}</div>
                    {r.subtitle && (
                      <div className="text-[11px] text-slate-500 truncate">{r.subtitle}</div>
                    )}
                  </div>
                  <span className="text-[10px] uppercase tracking-wider text-slate-400">{r.type}</span>
                </button>
              );
            }
            const a = item.a;
            return (
              <button
                key={a.href}
                onClick={() => go(i)}
                onMouseEnter={() => setActiveIdx(i)}
                className={`w-full flex items-center gap-3 px-4 py-2 text-left transition ${
                  active ? "bg-brand-50" : "hover:bg-slate-50"
                }`}
              >
                <span className="h-7 w-7 rounded-md bg-brand-50 text-brand-700 grid place-items-center shrink-0">
                  <Icon name={a.icon} size={14} />
                </span>
                <div className="flex-1 text-sm font-medium text-slate-800">{a.label}</div>
                <Icon name="arrow-right" size={14} className="text-slate-400" />
              </button>
            );
          })}
        </div>

        <div className="px-4 py-2 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-3">
            <span><span className="kbd">↑</span> <span className="kbd">↓</span> navigate</span>
            <span><span className="kbd">⏎</span> open</span>
          </div>
          <span><span className="kbd">esc</span> close</span>
        </div>
      </div>
    </div>
  );
}
