import clsx from "clsx";
import type { ReactElement } from "react";

export type IconName =
  | "dashboard"
  | "leads"
  | "company"
  | "contact"
  | "deal"
  | "task"
  | "activity"
  | "report"
  | "user"
  | "settings"
  | "search"
  | "plus"
  | "menu"
  | "close"
  | "chevron-down"
  | "chevron-right"
  | "logout"
  | "filter"
  | "download"
  | "phone"
  | "mail"
  | "calendar"
  | "note"
  | "check"
  | "alert"
  | "arrow-right"
  | "arrow-up"
  | "arrow-down"
  | "trending-up"
  | "trending-down"
  | "external"
  | "edit"
  | "trash"
  | "star"
  | "tag"
  | "globe"
  | "money"
  | "briefcase"
  | "sparkle"
  | "users"
  | "refresh";

const PATHS: Record<IconName, ReactElement> = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </>
  ),
  leads: (
    <>
      <path d="M12 2l2.4 5.4L20 8l-4 4 1 6-5-2.7L7 18l1-6-4-4 5.6-.6z" />
    </>
  ),
  company: (
    <>
      <rect x="3" y="6" width="18" height="14" rx="1.5" />
      <path d="M9 6V4a2 2 0 012-2h2a2 2 0 012 2v2" />
      <path d="M3 12h18" />
    </>
  ),
  contact: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0116 0" />
    </>
  ),
  deal: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="1.5" />
      <path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2" />
      <path d="M3 13h18" />
    </>
  ),
  task: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M8 9h8M8 13h8M8 17h5" />
    </>
  ),
  activity: (
    <>
      <path d="M3 12h4l3-8 4 16 3-8h4" />
    </>
  ),
  report: (
    <>
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0116 0" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 00.34 1.87l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.7 1.7 0 00-1.87-.34 1.7 1.7 0 00-1.04 1.56V21a2 2 0 01-4 0v-.08a1.7 1.7 0 00-1.04-1.56 1.7 1.7 0 00-1.87.34l-.06.06A2 2 0 014.21 16.94l.06-.06a1.7 1.7 0 00.34-1.87 1.7 1.7 0 00-1.56-1.04H3a2 2 0 010-4h.08a1.7 1.7 0 001.56-1.04 1.7 1.7 0 00-.34-1.87l-.06-.06A2 2 0 017.06 4.21l.06.06a1.7 1.7 0 001.87.34h.04a1.7 1.7 0 001.04-1.56V3a2 2 0 014 0v.08a1.7 1.7 0 001.04 1.56 1.7 1.7 0 001.87-.34l.06-.06a2 2 0 012.83 2.83l-.06.06a1.7 1.7 0 00-.34 1.87v.04a1.7 1.7 0 001.56 1.04H21a2 2 0 010 4h-.08a1.7 1.7 0 00-1.56 1.04z" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14M5 12h14" />
    </>
  ),
  menu: (
    <>
      <path d="M3 6h18M3 12h18M3 18h18" />
    </>
  ),
  close: (
    <>
      <path d="M6 6l12 12M18 6L6 18" />
    </>
  ),
  "chevron-down": (
    <>
      <path d="M6 9l6 6 6-6" />
    </>
  ),
  "chevron-right": (
    <>
      <path d="M9 6l6 6-6 6" />
    </>
  ),
  logout: (
    <>
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
      <path d="M16 17l5-5-5-5M21 12H9" />
    </>
  ),
  filter: (
    <>
      <path d="M3 5h18l-7 9v6l-4-2v-4z" />
    </>
  ),
  download: (
    <>
      <path d="M12 3v12M6 11l6 6 6-6M5 21h14" />
    </>
  ),
  phone: (
    <>
      <path d="M22 16.92V21a1 1 0 01-1.1 1 19 19 0 01-8.3-3 19 19 0 01-6-6A19 19 0 013.6 4.7 1 1 0 014.6 3.6h4.1a1 1 0 011 .8c.1.9.3 1.7.6 2.5a1 1 0 01-.2 1L8.6 9.4a16 16 0 006 6l1.5-1.5a1 1 0 011-.2c.8.3 1.6.5 2.5.6a1 1 0 01.8 1z" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 7 9-7" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 9h18M8 3v4M16 3v4" />
    </>
  ),
  note: (
    <>
      <path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z" />
      <path d="M14 3v6h6" />
      <path d="M9 13h6M9 17h6" />
    </>
  ),
  check: (
    <>
      <path d="M5 12l5 5L20 7" />
    </>
  ),
  alert: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4M12 16h.01" />
    </>
  ),
  "arrow-right": (
    <>
      <path d="M5 12h14M13 5l7 7-7 7" />
    </>
  ),
  "arrow-up": (
    <>
      <path d="M12 19V5M5 12l7-7 7 7" />
    </>
  ),
  "arrow-down": (
    <>
      <path d="M12 5v14M19 12l-7 7-7-7" />
    </>
  ),
  "trending-up": (
    <>
      <path d="M3 17l6-6 4 4 8-8M14 7h7v7" />
    </>
  ),
  "trending-down": (
    <>
      <path d="M3 7l6 6 4-4 8 8M14 17h7v-7" />
    </>
  ),
  external: (
    <>
      <path d="M14 3h7v7M10 14L21 3M21 14v5a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h5" />
    </>
  ),
  edit: (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 113 3L7 19l-4 1 1-4z" />
    </>
  ),
  trash: (
    <>
      <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
    </>
  ),
  star: (
    <>
      <path d="M12 2l3 7 7 .6-5.3 4.6 1.6 6.8L12 17l-6.3 4 1.6-6.8L2 9.6 9 9z" />
    </>
  ),
  tag: (
    <>
      <path d="M20 12l-8.6 8.6a2 2 0 01-2.8 0L2 14V2h12l6 6a2 2 0 010 2.8z" />
      <circle cx="7.5" cy="7.5" r="1.5" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20M12 2a15 15 0 010 20M12 2a15 15 0 000 20" />
    </>
  ),
  money: (
    <>
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <circle cx="12" cy="12" r="3" />
      <path d="M6 12h.01M18 12h.01" />
    </>
  ),
  briefcase: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2" />
    </>
  ),
  sparkle: (
    <>
      <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z" />
      <path d="M19 16l.6 1.8L21 18l-1.4.4L19 20l-.6-1.6L17 18l1.4-.6z" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
    </>
  ),
  refresh: (
    <>
      <path d="M3 12a9 9 0 0115-6.7L21 8M3 16l3 2.7A9 9 0 0021 12" />
      <path d="M16 8h5V3M8 16H3v5" />
    </>
  ),
};

export default function Icon({
  name,
  className,
  size = 16,
  strokeWidth = 1.75,
}: {
  name: IconName;
  className?: string;
  size?: number;
  strokeWidth?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={clsx("shrink-0", className)}
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  );
}
