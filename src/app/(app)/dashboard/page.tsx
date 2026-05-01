import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/rbac";
import { ACTIVE_STAGES, DEAL_STAGES, LEAD_SOURCES, leadStatusColor, LEAD_STATUSES } from "@/lib/constants";
import { formatMoney, relativeDate, shortDate } from "@/lib/format";
import PipelineChart from "@/components/PipelineChart";
import SourceChart from "@/components/SourceChart";
import TrendChart from "@/components/TrendChart";
import Sparkline from "@/components/Sparkline";
import Badge from "@/components/Badge";
import Icon, { type IconName } from "@/components/Icon";
import Avatar from "@/components/Avatar";
import Link from "next/link";

export default async function DashboardPage() {
  await requireUser();

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
  const last30 = new Date(now.getTime() - 30 * 24 * 3600 * 1000);
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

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
    recentLeads,
    historicalDeals,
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
    prisma.lead.findMany({
      where: { status: { not: "CONVERTED" } },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { owner: true },
    }),
    prisma.deal.findMany({
      where: {
        OR: [
          { closedAt: { gte: sixMonthsAgo } },
          { createdAt: { gte: sixMonthsAgo } },
        ],
      },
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
    return { stage: s.label, value: row?._sum.amount ?? 0, count: row?._count ?? 0 };
  });

  const sourceData = LEAD_SOURCES.map((s) => ({
    name: s.label,
    value: leadsBySource.find((r) => r.source === s.key)?._count ?? 0,
  })).filter((d) => d.value > 0);

  // Build 6-month trend data
  const months: { month: string; won: number; new: number; key: string }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    months.push({
      month: d.toLocaleDateString("en-US", { month: "short" }),
      won: 0,
      new: 0,
      key,
    });
  }
  for (const d of historicalDeals) {
    const created = new Date(d.createdAt);
    const createdKey = `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(2, "0")}`;
    const m = months.find((mm) => mm.key === createdKey);
    if (m) m.new += 1;
    if (d.closedAt && d.stage === "WON") {
      const closed = new Date(d.closedAt);
      const closedKey = `${closed.getFullYear()}-${String(closed.getMonth() + 1).padStart(2, "0")}`;
      const wm = months.find((mm) => mm.key === closedKey);
      if (wm) wm.won += d.amount;
    }
  }

  const wonSpark = months.map((m) => m.won);
  const newDealsSpark = months.map((m) => m.new);

  // pipeline sparkline by stage count
  const pipelineSpark = DEAL_STAGES.filter((s) => s.key !== "LOST").map((s) => {
    return pipelineByStage.find((r) => r.stage === s.key)?._count ?? 0;
  });

  return (
    <div className="p-6 space-y-5">
      <PageHeader
        title="Dashboard"
        subtitle="Your sales pulse at a glance"
        actions={
          <div className="flex items-center gap-2">
            <Link href="/my-work" className="btn-secondary btn-sm">
              <Icon name="sparkle" size={14} /> My Work
            </Link>
            <Link href="/leads/new" className="btn-primary btn-sm">
              <Icon name="plus" size={14} /> New Lead
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Pipeline value"
          value={formatMoney(pipelineValue)}
          sub={`${activeDeals.length} active deals`}
          accent="brand"
          icon="briefcase"
          spark={pipelineSpark}
          sparkColor="#1f5cf2"
        />
        <KpiCard
          label="Weighted forecast"
          value={formatMoney(weightedForecast)}
          sub="probability-adjusted"
          accent="violet"
          icon="trending-up"
          spark={pipelineSpark.map((v, i) => v * (i / pipelineSpark.length))}
          sparkColor="#8b5cf6"
        />
        <KpiCard
          label="Closed-won (MTD)"
          value={formatMoney(wonAmount)}
          sub={`${wonThisMonth.length} deals this month`}
          accent="green"
          icon="money"
          spark={wonSpark}
          sparkColor="#10b981"
        />
        <KpiCard
          label="Leads"
          value={leadsCount.toString()}
          sub={`${newLeads30} new · ${qualifiedLeads} qualified`}
          accent="amber"
          icon="leads"
          spark={newDealsSpark}
          sparkColor="#f59e0b"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card card-pad lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-semibold">Performance trend</h2>
              <p className="text-xs text-slate-500">Closed-won + new deals over the last 6 months</p>
            </div>
            <Link href="/reports" className="text-xs text-brand-600 hover:underline">
              Reports →
            </Link>
          </div>
          <TrendChart data={months} />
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
            <h2 className="font-semibold">Recent leads</h2>
            <Link href="/leads" className="text-xs text-brand-600 hover:underline">
              View all →
            </Link>
          </div>
          {recentLeads.length === 0 ? (
            <div className="text-sm text-slate-400 py-6 text-center">No leads yet</div>
          ) : (
            <ul className="space-y-2.5">
              {recentLeads.map((l) => (
                <li key={l.id} className="flex items-center gap-2.5 text-sm">
                  <Avatar name={`${l.firstName} ${l.lastName}`} size="sm" />
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/leads/${l.id}`}
                      className="font-medium hover:text-brand-600 line-clamp-1"
                    >
                      {l.firstName} {l.lastName}
                    </Link>
                    <div className="text-[11px] text-slate-500 truncate">
                      {l.companyName ?? "—"}
                    </div>
                  </div>
                  <Badge color={leadStatusColor(l.status)}>
                    {LEAD_STATUSES.find((s) => s.key === l.status)?.label}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card card-pad">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-red-500" />
              Overdue tasks
            </h2>
            <Link href="/tasks?filter=overdue" className="text-xs text-brand-600 hover:underline">
              View all →
            </Link>
          </div>
          {overdueTasks.length === 0 ? (
            <div className="text-sm text-slate-400 py-6 text-center">All caught up 🎉</div>
          ) : (
            <ul className="space-y-2.5">
              {overdueTasks.map((t) => (
                <li key={t.id} className="text-sm flex items-start gap-2">
                  <Icon name="alert" size={14} className="text-red-500 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <Link href="/tasks" className="font-medium hover:text-brand-600 line-clamp-1">
                      {t.title}
                    </Link>
                    <div className="text-[11px] text-red-600">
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
            <h2 className="font-semibold flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Upcoming tasks
            </h2>
            <Link href="/tasks" className="text-xs text-brand-600 hover:underline">
              View all →
            </Link>
          </div>
          {upcomingTasks.length === 0 ? (
            <div className="text-sm text-slate-400 py-6 text-center">Nothing scheduled</div>
          ) : (
            <ul className="space-y-2.5">
              {upcomingTasks.map((t) => (
                <li key={t.id} className="text-sm flex items-start gap-2">
                  <Icon name="calendar" size={14} className="text-amber-500 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <Link href="/tasks" className="font-medium hover:text-brand-600 line-clamp-1">
                      {t.title}
                    </Link>
                    <div className="text-[11px] text-slate-500">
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
                    <div className="text-[11px] text-slate-500">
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
  icon,
  spark,
  sparkColor,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: string;
  icon?: IconName;
  spark?: number[];
  sparkColor?: string;
}) {
  const ring: Record<string, string> = {
    brand: "from-brand-500 to-brand-700 bg-brand-50 text-brand-600",
    green: "from-emerald-500 to-emerald-700 bg-emerald-50 text-emerald-600",
    violet: "from-violet-500 to-violet-700 bg-violet-50 text-violet-600",
    amber: "from-amber-500 to-amber-700 bg-amber-50 text-amber-600",
  };
  const cls = ring[accent ?? "brand"] ?? ring.brand;
  return (
    <div className="card card-pad relative overflow-hidden">
      <div className={`absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br ${cls.split(" ")[0]} ${cls.split(" ")[1]} opacity-10`} />
      <div className="flex items-start justify-between">
        <div>
          <div className="kpi-label">{label}</div>
          <div className="kpi-value mt-1">{value}</div>
          {sub && <div className="text-xs text-slate-500 mt-0.5">{sub}</div>}
        </div>
        {icon && (
          <div className={`h-9 w-9 rounded-lg grid place-items-center ${cls.split(" ").slice(2).join(" ")}`}>
            <Icon name={icon} size={18} />
          </div>
        )}
      </div>
      {spark && spark.length > 0 && (
        <div className="mt-3">
          <Sparkline data={spark} color={sparkColor ?? "#1f5cf2"} />
        </div>
      )}
    </div>
  );
}
