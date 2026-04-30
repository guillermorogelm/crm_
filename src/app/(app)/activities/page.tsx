import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Badge from "@/components/Badge";
import { ACTIVITY_TYPES } from "@/lib/constants";
import { relativeDate } from "@/lib/format";

export default async function ActivitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; userId?: string }>;
}) {
  const sp = await searchParams;
  const where: Record<string, unknown> = {};
  if (sp.type) where.type = sp.type;
  if (sp.userId) where.userId = sp.userId;

  const [activities, users] = await Promise.all([
    prisma.activity.findMany({
      where,
      include: {
        user: true,
        company: true,
        contact: true,
        lead: true,
        deal: true,
      },
      orderBy: { occurredAt: "desc" },
      take: 200,
    }),
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="p-6 space-y-5">
      <PageHeader
        title="Activities"
        subtitle="All calls, emails, meetings, notes, and status changes"
      />

      <form className="card card-pad flex flex-wrap gap-3 items-end">
        <div>
          <label className="label">Type</label>
          <select name="type" defaultValue={sp.type ?? ""} className="select">
            <option value="">All</option>
            {ACTIVITY_TYPES.map((t) => (
              <option key={t.key} value={t.key}>{t.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">User</label>
          <select name="userId" defaultValue={sp.userId ?? ""} className="select">
            <option value="">Anyone</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
        </div>
        <button className="btn-secondary" type="submit">Apply</button>
      </form>

      {activities.length === 0 ? (
        <div className="card card-pad text-sm text-slate-500 text-center py-10">
          No activity yet.
        </div>
      ) : (
        <div className="card card-pad">
          <ol className="relative border-l border-slate-200 ml-3 space-y-5">
            {activities.map((a) => {
              const meta = ACTIVITY_TYPES.find((t) => t.key === a.type);
              const link = a.deal
                ? { href: `/deals/${a.deal.id}`, label: a.deal.name }
                : a.lead
                ? { href: `/leads/${a.lead.id}`, label: `${a.lead.firstName} ${a.lead.lastName}` }
                : a.contact
                ? { href: `/contacts/${a.contact.id}`, label: `${a.contact.firstName} ${a.contact.lastName}` }
                : a.company
                ? { href: `/companies/${a.company.id}`, label: a.company.name }
                : null;
              return (
                <li key={a.id} className="ml-4">
                  <span className="absolute -left-2 mt-1.5 h-3 w-3 rounded-full bg-white border-2 border-brand-500" />
                  <div className="flex items-center gap-2 text-sm">
                    <Badge color={meta?.color ?? "slate"}>
                      {meta?.icon} {meta?.label ?? a.type}
                    </Badge>
                    <span className="text-slate-500 text-xs">
                      {a.user?.name ?? "System"} · {relativeDate(a.occurredAt)}
                    </span>
                    {link && (
                      <Link href={link.href} className="text-xs text-brand-600 hover:underline">
                        → {link.label}
                      </Link>
                    )}
                  </div>
                  <div className="mt-1 text-sm font-medium">{a.subject}</div>
                  {a.body && (
                    <div className="mt-1 text-sm text-slate-600 whitespace-pre-wrap">{a.body}</div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
}
