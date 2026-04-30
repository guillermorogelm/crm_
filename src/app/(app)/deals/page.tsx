import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import PipelineKanban from "@/components/PipelineKanban";
import { ACTIVE_STAGES, DEAL_STAGES } from "@/lib/constants";
import { formatMoney } from "@/lib/format";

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
        )} weighted`}
        actions={
          <div className="flex items-center gap-2">
            <Link href="/deals?view=kanban" className={`btn-${view === "kanban" ? "primary" : "secondary"}`}>
              Pipeline
            </Link>
            <Link href="/deals?view=list" className={`btn-${view === "list" ? "primary" : "secondary"}`}>
              List
            </Link>
            <Link href="/deals/new" className="btn-primary">
              + New Deal
            </Link>
          </div>
        }
      />

      <form className="card card-pad flex gap-3 items-end">
        <div>
          <label className="label">Owner</label>
          <select name="ownerId" defaultValue={sp.ownerId ?? ""} className="select">
            <option value="">All</option>
            {owners.map((u) => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
        </div>
        <input type="hidden" name="view" value={view} />
        <button className="btn-secondary" type="submit">Apply</button>
      </form>

      {view === "kanban" ? (
        <PipelineKanban deals={deals} />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50">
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
                    <Link className="font-medium hover:text-brand-600" href={`/deals/${d.id}`}>
                      {d.name}
                    </Link>
                  </td>
                  <td className="table-td">
                    {d.company ? (
                      <Link className="hover:text-brand-600" href={`/companies/${d.company.id}`}>
                        {d.company.name}
                      </Link>
                    ) : "—"}
                  </td>
                  <td className="table-td">
                    {DEAL_STAGES.find((s) => s.key === d.stage)?.label}
                  </td>
                  <td className="table-td">{formatMoney(d.amount, d.currency)}</td>
                  <td className="table-td">{d.probability}%</td>
                  <td className="table-td">
                    {d.expectedCloseDate
                      ? new Date(d.expectedCloseDate).toLocaleDateString()
                      : "—"}
                  </td>
                  <td className="table-td">{d.owner?.name ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
