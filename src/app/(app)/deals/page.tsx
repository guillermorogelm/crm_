import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import KanbanBoard from "@/components/KanbanBoard";
import { ACTIVE_STAGES, DEAL_STAGES, dealStageColor } from "@/lib/constants";
import { formatMoney, shortDate } from "@/lib/format";
import Avatar from "@/components/Avatar";
import Icon from "@/components/Icon";
import Badge from "@/components/Badge";

export default async function DealsPage({
  searchParams,
}: {
  searchParams: Promise<{ ownerId?: string; view?: string }>;
}) {
  const sp = await searchParams;
  const view = sp.view === "list" ? "list" : "kanban";

  const deals = await prisma.deal.findMany({
    where: sp.ownerId ? { ownerId: sp.ownerId } : undefined,
    include: { company: true, owner: true, contact: true },
    orderBy: { updatedAt: "desc" },
  });
  const owners = await prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
  });

  const active = deals.filter((d) => ACTIVE_STAGES.includes(d.stage));
  const totalPipeline = active.reduce((s, d) => s + d.amount, 0);
  const weighted = active.reduce((s, d) => s + d.amount * (d.probability / 100), 0);

  return (
    <div className="p-6 space-y-5">
      <PageHeader
        title="Deals"
        subtitle={`${active.length} active · ${formatMoney(totalPipeline)} pipeline · ${formatMoney(
          weighted
        )} weighted forecast`}
        actions={
          <div className="flex items-center gap-2">
            <div className="flex bg-white border border-slate-200 rounded-md overflow-hidden text-sm shadow-sm">
              <Link
                href="/deals?view=kanban"
                className={`px-3 py-1.5 ${
                  view === "kanban" ? "bg-brand-50 text-brand-700 font-medium" : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                Pipeline
              </Link>
              <Link
                href="/deals?view=list"
                className={`px-3 py-1.5 border-l border-slate-200 ${
                  view === "list" ? "bg-brand-50 text-brand-700 font-medium" : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                List
              </Link>
            </div>
            <a href="/api/export/deals" className="btn-secondary btn-sm">
              <Icon name="download" size={14} /> Export CSV
            </a>
            <Link href="/deals/new" className="btn-primary btn-sm">
              <Icon name="plus" size={14} /> New Deal
            </Link>
          </div>
        }
      />

      <form className="card card-pad flex gap-3 items-end">
        <div>
          <label className="label">Owner</label>
          <select name="ownerId" defaultValue={sp.ownerId ?? ""} className="select min-w-[180px]">
            <option value="">All</option>
            {owners.map((u) => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
        </div>
        <input type="hidden" name="view" value={view} />
        <button className="btn-secondary" type="submit">
          <Icon name="filter" size={14} /> Apply
        </button>
        <div className="ml-auto text-xs text-slate-500 flex items-center gap-1">
          <Icon name="sparkle" size={12} /> Drag cards to change stage
        </div>
      </form>

      {view === "kanban" ? (
        <KanbanBoard deals={deals} />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50/70">
                <tr>
                  <th className="table-th">Name</th>
                  <th className="table-th">Company</th>
                  <th className="table-th">Stage</th>
                  <th className="table-th">Amount</th>
                  <th className="table-th">Probability</th>
                  <th className="table-th">Close date</th>
                  <th className="table-th">Owner</th>
                </tr>
              </thead>
              <tbody>
                {deals.map((d) => (
                  <tr key={d.id} className="table-row">
                    <td className="table-td">
                      <Link
                        className="font-medium hover:text-brand-600"
                        href={`/deals/${d.id}`}
                      >
                        {d.name}
                      </Link>
                    </td>
                    <td className="table-td">
                      {d.company ? (
                        <Link
                          className="hover:text-brand-600"
                          href={`/companies/${d.company.id}`}
                        >
                          {d.company.name}
                        </Link>
                      ) : "—"}
                    </td>
                    <td className="table-td">
                      <Badge color={dealStageColor(d.stage)}>
                        {DEAL_STAGES.find((s) => s.key === d.stage)?.label}
                      </Badge>
                    </td>
                    <td className="table-td font-semibold tabular-nums">
                      {formatMoney(d.amount, d.currency)}
                    </td>
                    <td className="table-td tabular-nums">{d.probability}%</td>
                    <td className="table-td text-slate-600">
                      {d.expectedCloseDate ? shortDate(d.expectedCloseDate) : "—"}
                    </td>
                    <td className="table-td">
                      {d.owner ? (
                        <div className="flex items-center gap-2">
                          <Avatar name={d.owner.name} size="xs" />
                          <span>{d.owner.name}</span>
                        </div>
                      ) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
