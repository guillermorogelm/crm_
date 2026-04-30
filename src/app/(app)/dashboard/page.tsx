import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { ACTIVE_STAGES, DEAL_STAGES, LEAD_SOURCES } from "@/lib/constants";
import { formatMoney, relativeDate, shortDate } from "@/lib/format";
import PipelineChart from "@/components/PipelineChart";
import SourceChart from "@/components/SourceChart";
import Badge from "@/components/Badge";
import Link from "next/link";

export default async function DashboardPage() {
  await requireUser();

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
  const last30 = new Date(now.getTime() - 30 * 24 * 3600 * 1000);

  const [
    activeDeals,
    wonThisMonth,
    leadsCount,
    newLeads30,
    qualifiedLeads,
    overdueTasks,
    upcomingTasks,
    recentActivities,
    pipelineByStage,
    leadsBySource,
  ] = await Promise.all([
    prisma.deal.findMany({
      where: { stage: { in: ACTIVE_STAGES } },
      include: { company: true, owner: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.deal.findMany({
      where: {
        stage: "WON",
        closedAt: { gte: startOfMonth, lte: endOfMonth },
      },
    }),
    prisma.lead.count(),
    prisma.lead.count({ where: { createdAt: { gte: last30 } } }),
    prisma.lead.count({ where: { status: "QUALIFIED" } }),
    prisma.task.findMany({
      where: { completedAt: null, dueAt: { lt: now } },
      take: 5,
      orderBy: { dueAt: "asc" },
      include: { assignee: true, company: true, contact: true, lead: true, deal: true },
    }),
    prisma.task.findMany({
      where: { completedAt: null, dueAt: { gte: now } },
      take: 5,
      orderBy: { dueAt: "asc" },
      include: { assignee: true, company: true, contact: true, lead: true, deal: true },
    }),
    prisma.activity.findMany({
      take: 8,
      orderBy: { occurredAt: "desc" },
      include: { user: true, company: true, contact: true, lead: true, deal: true },
    }),
    prisma.deal.groupBy({
      by: ["stage"],
      _sum: { amount: true },
      _count: true,
    }),
    prisma.lead.groupBy({
      by: ["source"],
      _count: true,
    }),
  ]);

  const pipelineValue = activeDeals.reduce((sum, d) => sum + d.amount, 0);
  const weightedForecast = activeDeals.reduce(
    (sum, d) => sum + d.amount * (d.probability / 100),
    0
  );
  const wonAmount = wonThisMonth.reduce((s, d) => s + d.amount, 0);

  const pipelineData = DEAL_STAGES.filter((s) => s.key !== "LOST").map((s) => {
    const row = pipelineByStage.find((r) => r.stage === s.key);
    return {
      stage: s.label,
      value: row?._sum.amount ?? 0,
      count: row?._count ?? 0,
    };
  });

  const sourceData = LEAD_SOURCES.map((s) => ({
    name: s.label,
    value: leadsBySource.find((r) => r.source === s.key)?._count ?? 0,
  })).filter((d) => d.value > 0);

  return (
    <div className="p-6 space-y-6">
      <PageHeader
        title="Dashboard"
        subtitle="Your sales pulse at a glance"
        actions={
          <Link href="/leads/new" className="btn-primary">
            + New Lead
          </Link>
        }
      />

      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Pipeline value"
          value={formatMoney(pipelineValue)}
          sub={`${activeDeals.length} active deals`}
          accent="brand"
        />
        <KpiCard
          label="Weighted forecast"
          value={formatMoney(weightedForecast)}
          sub="probability-adjusted"
          accent="violet"
        />
        <KpiCard
          label="Closed-won (MTD)"
          value={formatMoney(wonAmount)}
          sub={`${wonThisMonth.length} deals this month`}
          accent="green"
        />
        <KpiCard
          label="Leads"
          value={leadsCount.toString()}
          sub={`${newLeads30} new · ${qualifiedLeads} qualified`}
          accent="amber"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card card-pad lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-semibold">Pipeline by stage</h2>
              <p className="text-xs text-slate-500">Total deal value across stages</p>
            </div>
            <Link href="/deals" className="text-xs text-brand-600 hover:underline">
              View pipeline →
            </Link>
          </div>
          <PipelineChart data={pipelineData} />
        </div>
        <div className="card card-pad">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-semibold">Leads by source</h2>
              <p className="text-xs text-slate-500">Where they come from</p>
            </div>
          </div>
          {sourceData.length > 0 ? (
            <SourceChart data={sourceData} />
          ) : (
            <div className="text-sm text-slate-400 py-10 text-center">No leads yet</div>
          )}
        </div>
      </div>

      {/* Tasks & activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card card-pad">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Overdue tasks</h2>
            <Link href="/tasks" className="text-xs text-brand-600 hover:underline">
              View all →
            </Link>
          </div>
          {overdueTasks.length === 0 ? (
            <div className="text-sm text-slate-400 py-6 text-center">All caught up 🎉</div>
          ) : (
            <ul className="space-y-2">
              {overdueTasks.map((t) => (
                <li key={t.id} className="text-sm flex items-start gap-2">
                  <span className="mt-0.5">⚠️</span>
                  <div>
                    <Link href="/tasks" className="font-medium hover:text-brand-600">
                      {t.title}
                    </Link>
                    <div className="text-xs text-red-600">
                      Due {shortDate(t.dueAt)} · {t.assignee?.name ?? "Unassigned"}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card card-pad">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Upcoming tasks</h2>
            <Link href="/tasks" className="text-xs text-brand-600 hover:underline">
              View all →
            </Link>
          </div>
          {upcomingTasks.length === 0 ? (
            <div className="text-sm text-slate-400 py-6 text-center">Nothing scheduled</div>
          ) : (
            <ul className="space-y-2">
              {upcomingTasks.map((t) => (
                <li key={t.id} className="text-sm flex items-start gap-2">
                  <span className="mt-0.5">⏰</span>
                  <div>
                    <Link href="/tasks" className="font-medium hover:text-brand-600">
                      {t.title}
                    </Link>
                    <div className="text-xs text-slate-500">
                      Due {shortDate(t.dueAt)} · {t.assignee?.name ?? "Unassigned"}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card card-pad">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Recent activity</h2>
            <Link href="/activities" className="text-xs text-brand-600 hover:underline">
              View all →
            </Link>
          </div>
          {recentActivities.length === 0 ? (
            <div className="text-sm text-slate-400 py-6 text-center">No activity yet</div>
          ) : (
            <ul className="space-y-3">
              {recentActivities.map((a) => (
                <li key={a.id} className="text-sm flex items-start gap-2">
                  <Badge color="brand">{a.type}</Badge>
                  <div className="min-w-0">
                    <div className="font-medium truncate">{a.subject}</div>
                    <div className="text-xs text-slate-500">
                      {a.user?.name ?? "System"} · {relativeDate(a.occurredAt)}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: string;
}) {
  const ring: Record<string, string> = {
    brand: "from-brand-500 to-brand-700",
    green: "from-emerald-500 to-emerald-700",
    violet: "from-violet-500 to-violet-700",
    amber: "from-amber-500 to-amber-700",
  };
  return (
    <div className="card card-pad relative overflow-hidden">
      <div
        className={`absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br ${
          ring[accent ?? "brand"] ?? ring.brand
        } opacity-10`}
      />
      <div className="kpi-label">{label}</div>
      <div className="kpi-value mt-1">{value}</div>
      {sub && <div className="text-xs text-slate-500 mt-0.5">{sub}</div>}
    </div>
  );
}
