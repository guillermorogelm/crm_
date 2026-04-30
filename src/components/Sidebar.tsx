"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/leads", label: "Leads", icon: "✨" },
  { href: "/companies", label: "Companies", icon: "🏢" },
  { href: "/contacts", label: "Contacts", icon: "👥" },
  { href: "/deals", label: "Deals", icon: "💼" },
  { href: "/tasks", label: "Tasks", icon: "✅" },
  { href: "/activities", label: "Activities", icon: "📝" },
  { href: "/reports", label: "Reports", icon: "📈" },
];

const ADMIN_NAV = [
  { href: "/users", label: "Users", icon: "👤" },
  { href: "/settings", label: "Settings", icon: "⚙️" },
];

export default function Sidebar({ role }: { role: string }) {
  const pathname = usePathname();
  const isAdmin = role === "ADMIN" || role === "MANAGER";
  return (
    <aside className="hidden md:flex md:flex-col w-60 shrink-0 border-r border-slate-200 bg-white">
      <div className="px-4 py-4 flex items-center gap-2 border-b border-slate-100">
        <div className="h-8 w-8 rounded-md bg-brand-600 text-white grid place-items-center font-bold">
          Q
        </div>
        <div>
          <div className="text-sm font-semibold leading-tight">QuitoWeb</div>
          <div className="text-[11px] text-slate-500 leading-tight">CRM workspace</div>
        </div>
      </div>
      <nav className="flex-1 px-2 py-3 space-y-0.5">
        {NAV.map((n) => {
          const active = pathname === n.href || pathname.startsWith(n.href + "/");
          return (
            <Link
              key={n.href}
              href={n.href}
              className={clsx("nav-link", active && "nav-link-active")}
            >
              <span className="text-base">{n.icon}</span>
              <span>{n.label}</span>
            </Link>
          );
        })}
        {isAdmin && (
          <div className="pt-4">
            <div className="px-3 text-[11px] uppercase tracking-wide text-slate-400 mb-1">
              Admin
            </div>
            {ADMIN_NAV.map((n) => {
              const active = pathname === n.href || pathname.startsWith(n.href + "/");
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={clsx("nav-link", active && "nav-link-active")}
                >
                  <span className="text-base">{n.icon}</span>
                  <span>{n.label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </nav>
      <div className="px-4 py-3 text-[11px] text-slate-400 border-t border-slate-100">
        v0.1 · QuitoWeb CRM
      </div>
    </aside>
  );
}
