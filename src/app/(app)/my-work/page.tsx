import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { ACTIVE_STAGES, DEAL_STAGES, LEAD_STATUSES, leadStatusColor, dealStageColor } from "@/lib/constants";
import { formatMoney, relativeDate, shortDate } from "@/lib/format";
import Badge from "@/components/Badge";
import Link from "next/link";
import Icon from "@/components/Icon";
import { toggleTaskComplete } from "@/lib/actions/tasks";

export default async function MyWorkPage() {
  const user = await requireUser();

  const now = new Date();
  const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
  const weekEnd = new Date(now.getTime() + 7 * 24 * 3600 * 1000);

  const [overdueTasks, todayTasks, upcomingTasks, myLeads, myDeals, recentActivity] = await Promise.all([
    prisma.task.findMany({
      where: { assigneeId: user.id, completedAt: null, dueAt: { lt: now } },
      orderBy: { dueAt: "asc" },
      include: { lead: true, deal: true, company: true, contact: true },
    }),
    prisma.task.findMany({
      where: { assigneeId: user.id, completedAt: null, dueAt: { gte: now, lte: todayEnd } },
      orderBy: { dueAt: "asc" },
      include: { lead: true, deal: true, company: true, contact: true },
    }),
    prisma.task.findMany({
      where: { assigneeId: user.id, completedAt: null, dueAt: { gt: todayEnd, lte: weekEnd } },
      orderBy: { dueAt: "asc" },
      include: { lead: true, deal: true, company: true, contact: true },
    }),
    prisma.lead.findMany({
      where: { ownerId: user.id, status: { not: "CONVERTED" } },
      orderBy: { updatedAt: "desc" },
      take: 6,
    }),
    prisma.deal.findMany({
      where: { ownerId: user.id, stage: { in: ACTIVE_STAGES } },
      include: { company: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.activity.findMany({
      where: { userId: user.id },
      orderBy: { occurredAt: "desc" },
      take: 8,
      include: { lead: true, deal: true, company: true, contact: true },
    }),
  ]);

  const myPipeline = myDeals.reduce((s, d) => s + d.amount, 0);
  const myWeighted = myDeals.reduce((s, d) => s + d.amount * (d.probability / 100), 0);

  return (
    <div className="p-6 space-y-5">
      <PageHeader
        title={`Welcome, ${user.name.split(" ")[0]}`}
        subtitle="Your tasks, leads, deals, and recent activity"
        actions={
          <Link href="/tasks/new" className="btn-primary btn-sm">
            <Icon name="plus" size={14} /> New Task
          </Link>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Overdue" value={overdueTasks.length.toString()} icon="alert" tone="red" />
        <Stat label="Due today" value={todayTasks.length.toString()} icon="calendar" tone="amber" />
        <Stat label="My pipeline" value={formatMoney(myPipeline)} icon="briefcase" tone="brand" />
        <Stat label="My weighted" value={formatMoney(myWeighted)} icon="trending-up" tone="violet" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Tasks */}
        <div className="lg:col-span-2 space-y-5">
          <TaskGroup title="Overdue" items={overdueTasks} tone="red" emptyText="Nothing overdue 🎉" />
          <TaskGroup title="Today" items={todayTasks} tone="amber" emptyText="Nothing due today" />
          <TaskGroup title="This week" items={upcomingTasks} tone="slate" emptyText="Nothing scheduled this week" />
        </div>

        <div className="space-y-5">
          {/* My deals */}
          <div className="card card-pad">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold">My deals</h2>
              <Link href="/deals" className="text-xs text-brand-600 hover:underline">View all →</Link>
            </div>
            {myDeals.length === 0 ? (
              <div className="text-sm text-slate-400 py-4 text-center">No active deals</div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {myDeals.slice(0, 6).map((d) => (
                  <li key={d.id} className="py-2">
                    <Link href={`/deals/${d.id}`} className="font-medium text-sm hover:text-brand-600 line-clamp-1">
                      {d.name}
                    </Link>
                    <div className="flex items-center justify-between mt-0.5">
                      <span className="text-[11px] text-slate-500">{d.company?.name ?? "—"}</span>
                      <Badge color={dealStageColor(d.stage)}>
                        {DEAL_STAGES.find((s) => s.key === d.stage)?.label}
                      </Badge>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {formatMoney(d.amount, d.currency)} · {d.probability}%
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* My leads */}
          <div className="card card-pad">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold">My leads</h2>
              <Link href="/leads" className="text-xs text-brand-600 hover:underline">View all →</Link>
            </div>
            {myLeads.length === 0 ? (
              <div className="text-sm text-slate-400 py-4 text-center">No open leads</div>
            ) : (
              <ul className="space-y-2">
                {myLeads.map((l) => (
                  <li key={l.id} className="flex items-center justify-between text-sm">
                    <div className="min-w-0 flex-1">
                      <Link href={`/leads/${l.id}`} className="font-medium hover:text-brand-600 line-clamp-1">
                        {l.firstName} {l.lastName}
                      </Link>
                      <div className="text-[11px] text-slate-500 truncate">{l.companyName ?? "—"}</div>
                    </div>
                    <Badge color={leadStatusColor(l.status)}>
                      {LEAD_STATUSES.find((s) => s.key === l.status)?.label}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Recent activity */}
          <div className="card card-pad">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold">My recent activity</h2>
              <Link href="/activities" className="text-xs text-brand-600 hover:underline">View all →</Link>
            </div>
            {recentActivity.length === 0 ? (
              <div className="text-sm text-slate-400 py-4 text-center">No activity yet</div>
            ) : (
              <ul className="space-y-3">
                {recentActivity.map((a) => (
                  <li key={a.id} className="text-sm">
                    <div className="font-medium line-clamp-1">{a.subject}</div>
                    <div className="text-[11px] text-slate-500">
                      {a.type} · {relativeDate(a.occurredAt)}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, icon, tone }: { label: string; value: string; icon: "alert" | "calendar" | "briefcase" | "trending-up"; tone: string }) {
  const toneCls: Record<string, string> = {
    red: "bg-red-50 text-red-700",
    amber: "bg-amber-50 text-amber-700",
    brand: "bg-brand-50 text-brand-700",
    violet: "bg-violet-50 text-violet-700",
  };
  return (
    <div className="card card-pad-sm flex items-center gap-3 px-4 py-3">
      <div className={`h-9 w-9 rounded-lg grid place-items-center ${toneCls[tone] ?? toneCls.brand}`}>
        <Icon name={icon} size={18} />
      </div>
      <div>
        <div className="kpi-label">{label}</div>
        <div className="text-xl font-semibold tracking-tight">{value}</div>
      </div>
    </div>
  );
}

type TaskItem = {
  id: string;
  title: string;
  dueAt: Date | null;
  priority: string;
  type: string;
  description: string | null;
  completedAt: Date | null;
  lead: { id: string; firstName: string; lastName: string } | null;
  deal: { id: string; name: string } | null;
  company: { id: string; name: string } | null;
  contact: { id: string; firstName: string; lastName: string } | null;
};

function TaskGroup({
  title,
  items,
  tone,
  emptyText,
}: {
  title: string;
  items: TaskItem[];
  tone: string;
  emptyText: string;
}) {
  const dot: Record<string, string> = {
    red: "bg-red-500",
    amber: "bg-amber-500",
    slate: "bg-slate-400",
  };
  return (
    <div className="card">
      <div className="px-5 py-3 flex items-center justify-between border-b border-slate-100">
        <div className="font-semibold flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${dot[tone] ?? dot.slate}`} />
          {title}
        </div>
        <span className="text-xs text-slate-500">{items.length} task{items.length === 1 ? "" : "s"}</span>
      </div>
      {items.length === 0 ? (
        <div className="px-5 py-6 text-sm text-slate-400 text-center">{emptyText}</div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {items.map((t) => {
            const link = t.deal
              ? { href: `/deals/${t.deal.id}`, label: t.deal.name }
              : t.lead
              ? { href: `/leads/${t.lead.id}`, label: `${t.lead.firstName} ${t.lead.lastName}` }
              : t.contact
              ? { href: `/contacts/${t.contact.id}`, label: `${t.contact.firstName} ${t.contact.lastName}` }
              : t.company
              ? { href: `/companies/${t.company.id}`, label: t.company.name }
              : null;
            const toggle = async () => {
              "use server";
              await toggleTaskComplete(t.id);
            };
            return (
              <li key={t.id} className="px-5 py-3 flex items-start gap-3 hover:bg-slate-50/50">
                <form action={toggle}>
                  <button
                    type="submit"
                    className="mt-0.5 h-4 w-4 rounded-full border border-slate-300 hover:border-brand-500 grid place-items-center"
                    aria-label="Mark complete"
                  />
                </form>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-slate-900">{t.title}</div>
                  {t.description && (
                    <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">{t.description}</div>
                  )}
                  <div className="flex items-center flex-wrap gap-2 mt-1">
                    {t.dueAt && (
                      <span className="text-[11px] text-slate-500 flex items-center gap-1">
                        <Icon name="calendar" size={11} />
                        {shortDate(t.dueAt)}
                      </span>
                    )}
                    {link && (
                      <Link href={link.href} className="text-[11px] text-brand-600 hover:underline">
                        {link.label}
                      </Link>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
