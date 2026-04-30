import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { LEAD_STATUSES, LEAD_SOURCES, leadStatusColor } from "@/lib/constants";
import Badge from "@/components/Badge";
import EmptyState from "@/components/EmptyState";
import { relativeDate } from "@/lib/format";

type Status = (typeof LEAD_STATUSES)[number]["key"];
type Source = (typeof LEAD_SOURCES)[number]["key"];

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; source?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const status = sp.status as Status | undefined;
  const source = sp.source as Source | undefined;

  const leads = await prisma.lead.findMany({
    where: {
      AND: [
        status ? { status } : {},
        source ? { source } : {},
        q
          ? {
              OR: [
                { firstName: { contains: q } },
                { lastName: { contains: q } },
                { email: { contains: q } },
                { companyName: { contains: q } },
              ],
            }
          : {},
      ],
    },
    include: { owner: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <div className="p-6 space-y-5">
      <PageHeader
        title="Leads"
        subtitle="Capture, qualify, and convert new prospects"
        actions={
          <Link href="/leads/new" className="btn-primary">
            + New Lead
          </Link>
        }
      />

      <form className="card card-pad flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[200px]">
          <label className="label">Search</label>
          <input name="q" defaultValue={q} className="input" placeholder="Name, email, company…" />
        </div>
        <div>
          <label className="label">Status</label>
          <select name="status" defaultValue={status ?? ""} className="select">
            <option value="">All</option>
            {LEAD_STATUSES.map((s) => (
              <option key={s.key} value={s.key}>{s.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Source</label>
          <select name="source" defaultValue={source ?? ""} className="select">
            <option value="">All</option>
            {LEAD_SOURCES.map((s) => (
              <option key={s.key} value={s.key}>{s.label}</option>
            ))}
          </select>
        </div>
        <button className="btn-secondary" type="submit">Apply</button>
      </form>

      {leads.length === 0 ? (
        <EmptyState
          icon="✨"
          title="No leads yet"
          description="Capture your first lead to start qualifying."
          action={<Link href="/leads/new" className="btn-primary">+ New Lead</Link>}
        />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="table-th">Name</th>
                <th className="table-th">Company</th>
                <th className="table-th">Source</th>
                <th className="table-th">Status</th>
                <th className="table-th">Score</th>
                <th className="table-th">Owner</th>
                <th className="table-th">Created</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.id} className="table-row">
                  <td className="table-td">
                    <Link className="font-medium hover:text-brand-600" href={`/leads/${l.id}`}>
                      {l.firstName} {l.lastName}
                    </Link>
                    <div className="text-xs text-slate-500">{l.email ?? "—"}</div>
                  </td>
                  <td className="table-td">{l.companyName ?? "—"}</td>
                  <td className="table-td">
                    {LEAD_SOURCES.find((s) => s.key === l.source)?.label}
                  </td>
                  <td className="table-td">
                    <Badge color={leadStatusColor(l.status)}>
                      {LEAD_STATUSES.find((s) => s.key === l.status)?.label}
                    </Badge>
                  </td>
                  <td className="table-td">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-20 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-brand-500"
                          style={{ width: `${l.score}%` }}
                        />
                      </div>
                      <span className="text-xs text-slate-500">{l.score}</span>
                    </div>
                  </td>
                  <td className="table-td">{l.owner?.name ?? "—"}</td>
                  <td className="table-td text-slate-500">{relativeDate(l.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
