import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
};

export async function requireUser(): Promise<SessionUser> {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return {
    id: session.user.id,
    name: session.user.name ?? "",
    email: session.user.email ?? "",
    role: session.user.role,
  };
}

export async function requireRole(roles: Role[]): Promise<SessionUser> {
  const user = await requireUser();
  if (!roles.includes(user.role)) redirect("/forbidden");
  return user;
}

export function can(role: Role, action: Action): boolean {
  return PERMISSIONS[action].includes(role);
}

export type Action =
  | "user.manage"
  | "settings.manage"
  | "company.write"
  | "company.delete"
  | "contact.write"
  | "contact.delete"
  | "lead.write"
  | "lead.delete"
  | "lead.convert"
  | "deal.write"
  | "deal.delete"
  | "task.write"
  | "task.delete"
  | "report.view";

const ALL: Role[] = ["ADMIN", "MANAGER", "SALES_REP", "READ_ONLY"];
const STAFF: Role[] = ["ADMIN", "MANAGER", "SALES_REP"];
const MGR: Role[] = ["ADMIN", "MANAGER"];

const PERMISSIONS: Record<Action, Role[]> = {
  "user.manage": ["ADMIN"],
  "settings.manage": MGR,
  "company.write": STAFF,
  "company.delete": MGR,
  "contact.write": STAFF,
  "contact.delete": MGR,
  "lead.write": STAFF,
  "lead.delete": MGR,
  "lead.convert": STAFF,
  "deal.write": STAFF,
  "deal.delete": MGR,
  "task.write": STAFF,
  "task.delete": STAFF,
  "report.view": ALL,
};
