"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Icon from "@/components/Icon";
import Avatar from "@/components/Avatar";
import CommandPalette from "@/components/CommandPalette";

export default function Topbar({
  user,
  onSignOut,
}: {
  user: { name: string; email: string; role: string };
  onSignOut: () => Promise<void>;
}) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const addRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      }
      if (e.key === "Escape") setPaletteOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
      if (addRef.current && !addRef.current.contains(e.target as Node)) setAddOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <header className="h-14 shrink-0 bg-white border-b border-slate-200 flex items-center gap-3 px-3 md:px-5 sticky top-0 z-20">
      <div className="md:hidden w-9" />

      <button
        onClick={() => setPaletteOpen(true)}
        className="flex-1 max-w-md flex items-center gap-2 px-3 py-1.5 rounded-md border border-slate-200 bg-slate-50 hover:bg-white hover:border-slate-300 text-slate-500 text-sm transition"
      >
        <Icon name="search" size={16} />
        <span className="flex-1 text-left">Search anything…</span>
        <span className="kbd">⌘K</span>
      </button>

      <div className="ml-auto flex items-center gap-2">
        {/* Quick add */}
        <div className="relative" ref={addRef}>
          <button
            onClick={() => setAddOpen((v) => !v)}
            className="btn-primary btn-sm gap-1.5"
            aria-haspopup="menu"
            aria-expanded={addOpen}
          >
            <Icon name="plus" size={14} />
            <span className="hidden sm:inline">New</span>
            <Icon name="chevron-down" size={12} className="opacity-80" />
          </button>
          {addOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden"
            >
              {[
                { href: "/leads/new", label: "Lead", icon: "leads" as const, hint: "New prospect" },
                { href: "/companies/new", label: "Company", icon: "company" as const, hint: "B2B account" },
                { href: "/contacts/new", label: "Contact", icon: "contact" as const, hint: "Person" },
                { href: "/deals/new", label: "Deal", icon: "deal" as const, hint: "Opportunity" },
                { href: "/tasks/new", label: "Task", icon: "task" as const, hint: "Follow-up / to-do" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setAddOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 hover:bg-slate-50 transition"
                >
                  <span className="h-7 w-7 rounded-md bg-brand-50 text-brand-700 grid place-items-center">
                    <Icon name={item.icon} size={15} />
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-medium text-slate-800">{item.label}</span>
                    <span className="block text-[11px] text-slate-500">{item.hint}</span>
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="hidden lg:block w-px h-6 bg-slate-200 mx-1" />

        {/* User menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2 px-1 py-1 rounded-md hover:bg-slate-50 transition"
            aria-haspopup="menu"
          >
            <Avatar name={user.name} size="sm" />
            <div className="hidden lg:block text-right">
              <div className="text-sm font-medium leading-tight">{user.name}</div>
              <div className="text-[11px] text-slate-500 leading-tight">
                {user.role.toLowerCase().replace("_", " ")}
              </div>
            </div>
            <Icon name="chevron-down" size={14} className="text-slate-400 hidden lg:block" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 mt-2 w-60 bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden">
              <div className="px-3 py-3 border-b border-slate-100">
                <div className="text-sm font-medium">{user.name}</div>
                <div className="text-xs text-slate-500 truncate">{user.email}</div>
              </div>
              <Link
                href="/my-work"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-slate-50"
              >
                <Icon name="sparkle" size={14} /> My Work
              </Link>
              <form action={onSignOut}>
                <button
                  type="submit"
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition"
                >
                  <Icon name="logout" size={14} /> Sign out
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </header>
  );
}
