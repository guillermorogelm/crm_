"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { useState } from "react";
import Icon, { type IconName } from "@/components/Icon";

type NavItem = { href: string; label: string; icon: IconName };

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { href: "/my-work", label: "My Work", icon: "sparkle" },
  { href: "/leads", label: "Leads", icon: "leads" },
  { href: "/companies", label: "Companies", icon: "company" },
  { href: "/contacts", label: "Contacts", icon: "contact" },
  { href: "/deals", label: "Deals", icon: "deal" },
  { href: "/tasks", label: "Tasks", icon: "task" },
  { href: "/activities", label: "Activities", icon: "activity" },
  { href: "/reports", label: "Reports", icon: "report" },
];

const ADMIN_NAV: NavItem[] = [
  { href: "/users", label: "Users", icon: "users" },
  { href: "/settings", label: "Settings", icon: "settings" },
];

export default function Sidebar({ role }: { role: string }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAdmin = role === "ADMIN" || role === "MANAGER";

  return (
    <>
      {/* mobile menu button (rendered into Topbar via portal? Just keep it here floating) */}
      <button
        onClick={() => setMobileOpen(true)}
        aria-label="Open menu"
        className="md:hidden fixed top-3 left-3 z-30 h-9 w-9 rounded-md bg-white border border-slate-200 grid place-items-center shadow-sm"
      >
        <Icon name="menu" size={18} />
      </button>

      {/* desktop sidebar */}
      <SidebarBody role={role} isAdmin={isAdmin} className="hidden md:flex" />

      {/* mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          <button
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
            className="flex-1 bg-slate-900/40"
          />
          <div className="w-64 bg-white border-l border-slate-200 shadow-xl">
            <SidebarBody
              role={role}
              isAdmin={isAdmin}
              onNavigate={() => setMobileOpen(false)}
              showClose
              onClose={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}

function SidebarBody({
  isAdmin,
  className,
  onNavigate,
  showClose,
  onClose,
}: {
  role: string;
  isAdmin: boolean;
  className?: string;
  onNavigate?: () => void;
  showClose?: boolean;
  onClose?: () => void;
}) {
  const pathname = usePathname();
  return (
    <aside
      className={clsx(
        "md:flex md:flex-col w-60 shrink-0 border-r border-slate-200 bg-white",
        className
      )}
    >
      <div className="px-4 py-4 flex items-center gap-2 border-b border-slate-100">
        <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-white grid place-items-center font-bold shadow-sm">
          Q
        </div>
        <div className="flex-1">
          <div className="text-sm font-semibold leading-tight">QuitoWeb</div>
          <div className="text-[11px] text-slate-500 leading-tight">CRM workspace</div>
        </div>
        {showClose && (
          <button onClick={onClose} className="btn-ghost p-1.5" aria-label="Close menu">
            <Icon name="close" size={16} />
          </button>
        )}
      </div>

      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
        {NAV.map((n) => {
          const active = pathname === n.href || pathname.startsWith(n.href + "/");
          return (
            <Link
              key={n.href}
              href={n.href}
              onClick={onNavigate}
              className={clsx("nav-link", active && "nav-link-active")}
            >
              <Icon name={n.icon} size={18} />
              <span>{n.label}</span>
            </Link>
          );
        })}
        {isAdmin && (
          <div className="pt-4">
            <div className="px-3 text-[10px] uppercase tracking-wider text-slate-400 mb-1 font-semibold">
              Admin
            </div>
            {ADMIN_NAV.map((n) => {
              const active = pathname === n.href || pathname.startsWith(n.href + "/");
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  onClick={onNavigate}
                  className={clsx("nav-link", active && "nav-link-active")}
                >
                  <Icon name={n.icon} size={18} />
                  <span>{n.label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </nav>

      <div className="px-4 py-3 text-[11px] text-slate-400 border-t border-slate-100 flex items-center justify-between">
        <span>v0.2 · QuitoWeb</span>
        <span className="kbd">⌘K</span>
      </div>
    </aside>
  );
}
