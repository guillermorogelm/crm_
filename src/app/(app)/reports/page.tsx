import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import { DEAL_STAGES, LEAD_SOURCES, LEAD_STATUSES } from "@/lib/constants";
import { formatMoney } from "@/lib/format";
import PipelineChart from "@/components/PipelineChart";
import SourceChart from "@/components/SourceChart";
import TrendChart from "@/components/TrendChart";
import Avatar from "@/components/Avatar";
import Icon, { type IconName } from "@/components/Icon";
import { requireUser } from "@/lib/rbac";

export default async function ReportsPage() {
  await requireUser();

  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [allDeals, dealsByStage, leadsBySource, leadsByStatus, historicalDeals] = await Promise.all([
    prisma.deal.findMany({ include: { owner: true } }),
    prisma.deal.groupBy({ by: ["stage"], _sum: { amount: true }, _count: true }),
    prisma.lead.groupBy({ by: ["source"], _count: true }),
    prisma.lead.groupBy({ by: ["status"], _count: true }),
    prisma.deal.findMany({
      where: {
        OR: [
          { closedAt: { gte: sixMonthsAgo } },
          { createdAt: { gte: sixMonthsAgo } },
        ],
      },
    }),
  ]);

  const won = allDeals.filter((d) => d.stage === "WON");
  const lost = allDeals.filter((d) => d.stage === "LOST");
  const active = allDeals.filter((d) => d.stage !== "WON" && d.stage !== "LOST");

  const totalWonAmount = won.reduce((s, d) => s + d.amount, 0);
  const totalLostAmount = lost.reduce((s, d) => s + d.amount, 0);
  const winRate = won.length + lost.length > 0
    ? (won.length / (won.length + lost.length)) * 100
    : 0;

  // Per-rep leaderboard
  const repStats = new Map<string, { name: string; deals: number; won: number; pipeline: number; closed: number }>();
  for (const d of allDeals) {
    const key = d.owner?.id ?? "_unassigned";
    const cur = repStats.get(key) ?? {
      name: d.owner?.name ?? "Unassigned",
      deals: 0,
      won: 0,
      pipeline: 0,
      closed: 0,
    };
    cur.deals += 1;
    if (d.stage === "WON") {
      cur.won += 1;
      cur.closed += d.amount;
    } else if (d.stage !== "LOST") {
      cur.pipeline += d.amount;
    }
    repStats.set(key, cur);
  }
  const leaderboard = [...repStats.values()].sort((a, b) => b.closed - a.closed);

  const pipelineData = DEAL_STAGES.filter((s) => s.key !== "LOST").map((s) => {
    const r = dealsByStage.find((x) => x.stage === s.key);
    return { stage: s.label, value: r?._sum.amount ?? 0, count: r?._count ?? 0 };
  });

  const sourceData = LEAD_SOURCES.map((s) => ({
    name: s.label,
    value: leadsBySource.find((r) => r.source === s.key)?._count ?? 0,
  })).filter((d) => d.value > 0);

  const leadFunnel = LEAD_STATUSES.map((s) => ({
    label: s.label,
    count: leadsByStatus.find((r) => r.status === s.key)?._count ?? 0,
  }));

  // Build 6-month trend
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

  return (
    <div className="p-6 space-y-5">
      <PageHeader title="Reports" subtitle="Sales performance and conversion metrics" />

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Stat
          label="Win rate"
          value={`${winRate.toFixed(1)}%`}
          sub={`${won.length} won / ${lost.length} lost`}
          icon="trending-up"
          tone="green"
        />
        <Stat
          label="Closed-won"
          value={formatMoney(totalWonAmount)}
          sub={`${won.length} deals`}
          icon="money"
          tone="brand"
        />
        <Stat
          label="Active pipeline"
          value={formatMoney(active.reduce((s, d) => s + d.amount, 0))}
          sub={`${active.length} deals`}
          icon="briefcase"
          tone="violet"
        />
        <Stat
          label="Lost value"
          value={formatMoney(totalLostAmount)}
          sub={`${lost.length} lost`}
          icon="trending-down"
          tone="red"
        />
      </div>

      <div className="card card-pad">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="font-semibold">6-month performance</h2>
            <p className="text-xs text-slate-500">Closed-won revenue + new deal volume</p>
          </div>
        </div>
        <TrendChart data={months} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card card-pad">
          <h2 className="font-semibold mb-2">Pipeline by stage</h2>
          <PipelineChart data={pipelineData} />
        </div>
        <div className="card card-pad">
          <h2 className="font-semibold mb-2">Leads by source</h2>
          {sourceData.length > 0 ? (
            <SourceChart data={sourceData} />
          ) : (
            <div className="text-slate-400 text-sm py-10 text-center">No leads</div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card card-pad">
          <h2 className="font-semibold mb-3">Lead funnel</h2>
          <ul className="space-y-2.5">
            {leadFunnel.map((s) => {
              const max = Math.max(...leadFunnel.map((x) => x.count), 1);
              const pct = (s.count / max) * 100;
              return (
                <li key={s.label} className="text-sm">
                  <div className="flex justify-between mb-1">
                    <span className="font-medium">{s.label}</span>
                    <span className="text-slate-500 tabular-nums">{s.count}</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-brand-400 to-brand-600"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="card card-pad">
          <h2 className="font-semibold mb-3">Rep leaderboard</h2>
          {leaderboard.length === 0 ? (
            <div className="text-sm text-slate-400 py-6 text-center">No data</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="text-xs text-slate-500">
                <tr>
                  <th className="text-left py-2">Rep</th>
                  <th className="text-right">Deals</th>
                  <th className="text-right">Won</th>
                  <th className="text-right">Closed</th>
                  <th className="text-right">Pipeline</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((r) => (
                  <tr key={r.name} className="border-t border-slate-100">
                    <td className="py-2 font-medium">
                      <div className="flex items-center gap-2">
                        <Avatar name={r.name} size="xs" />
                        {r.name}
                      </div>
                    </td>
                    <td className="text-right tabular-nums">{r.deals}</td>
                    <td className="text-right tabular-nums">{r.won}</td>
                    <td className="text-right tabular-nums font-semibold">{formatMoney(r.closed)}</td>
                    <td className="text-right tabular-nums text-slate-600">{formatMoney(r.pipeline)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="card card-pad">
        <h2 className="font-semibold mb-3">Lost reasons</h2>
        {lost.length === 0 ? (
          <div className="text-sm text-slate-400">No lost deals</div>
        ) : (
          <ul className="text-sm space-y-1.5">
            {Object.entries(
              lost.reduce<Record<string, number>>((acc, d) => {
                const key = d.lostReason || "Not specified";
                acc[key] = (acc[key] ?? 0) + 1;
                return acc;
              }, {})
            )
              .sort((a, b) => b[1] - a[1])
              .map(([reason, count]) => (
                <li key={reason} className="flex justify-between border-b last:border-b-0 border-slate-100 py-1">
                  <span>{reason}</span>
                  <span className="text-slate-500 tabular-nums">{count}</span>
                </li>
              ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  sub,
  icon,
  tone,
}: {
  label: string;
  value: string;
  sub?: string;
  icon: IconName;
  tone: string;
}) {
  const toneCls: Record<string, string> = {
    green: "bg-emerald-50 text-emerald-600",
    brand: "bg-brand-50 text-brand-600",
    violet: "bg-violet-50 text-violet-600",
    red: "bg-red-50 text-red-600",
  };
  return (
    <div className="card card-pad flex items-center justify-between gap-3">
      <div>
        <div className="kpi-label">{label}</div>
        <div className="kpi-value mt-1">{value}</div>
        {sub && <div className="text-xs text-slate-500 mt-0.5">{sub}</div>}
      </div>
      <div className={`h-10 w-10 rounded-lg grid place-items-center ${toneCls[tone] ?? toneCls.brand}`}>
        <Icon name={icon} size={20} />
      </div>
    </div>
  );
}
