import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { LEAD_STATUSES, LEAD_SOURCES, leadStatusColor } from "@/lib/constants";
import Badge from "@/components/Badge";
import EmptyState from "@/components/EmptyState";
import { relativeDate } from "@/lib/format";
import Avatar from "@/components/Avatar";
import Icon from "@/components/Icon";
import Pagination from "@/components/Pagination";

type Status = (typeof LEAD_STATUSES)[number]["key"];
type Source = (typeof LEAD_SOURCES)[number]["key"];

const PAGE_SIZE = 25;

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; source?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const status = sp.status as Status | undefined;
  const source = sp.source as Source | undefined;
  const page = Math.max(1, Number(sp.page) || 1);

  const where = {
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
  };

  const [leads, total] = await Promise.all([
    prisma.lead.findMany({
      where,
      include: { owner: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.lead.count({ where }),
  ]);

  return (
    <div className="p-6 space-y-5">
      <PageHeader
        title="Leads"
        subtitle="Capture, qualify, and convert new prospects"
        actions={
          <div className="flex items-center gap-2">
            <a href="/api/export/leads" className="btn-secondary btn-sm">
              <Icon name="download" size={14} /> Export CSV
            </a>
            <Link href="/leads/new" className="btn-primary btn-sm">
              <Icon name="plus" size={14} /> New Lead
            </Link>
          </div>
        }
      />

      <form className="card card-pad flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[220px]">
          <label className="label">Search</label>
          <div className="relative">
            <Icon name="search" size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              name="q"
              defaultValue={q}
              className="input pl-9"
              placeholder="Name, email, company…"
            />
          </div>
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
        <button className="btn-secondary" type="submit">
          <Icon name="filter" size={14} /> Apply
        </button>
      </form>

      {leads.length === 0 ? (
        <EmptyState
          icon="✨"
          title="No leads match"
          description={q || status || source ? "Try clearing filters." : "Capture your first lead to start qualifying."}
          action={
            <Link href="/leads/new" className="btn-primary">
              <Icon name="plus" size={14} /> New Lead
            </Link>
          }
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50/70">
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
                      <div className="flex items-center gap-2.5">
                        <Avatar name={`${l.firstName} ${l.lastName}`} size="sm" />
                        <div className="min-w-0">
                          <Link className="font-medium hover:text-brand-600" href={`/leads/${l.id}`}>
                            {l.firstName} {l.lastName}
                          </Link>
                          <div className="text-[11px] text-slate-500 truncate">{l.email ?? "—"}</div>
                        </div>
                      </div>
                    </td>
                    <td className="table-td">{l.companyName ?? "—"}</td>
                    <td className="table-td text-slate-600">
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
                            className={
                              l.score >= 75
                                ? "h-full bg-emerald-500"
                                : l.score >= 40
                                ? "h-full bg-brand-500"
                                : "h-full bg-slate-300"
                            }
                            style={{ width: `${l.score}%` }}
                          />
                        </div>
                        <span className="text-xs text-slate-500 tabular-nums">{l.score}</span>
                      </div>
                    </td>
                    <td className="table-td">
                      {l.owner ? (
                        <div className="flex items-center gap-2">
                          <Avatar name={l.owner.name} size="xs" />
                          <span>{l.owner.name}</span>
                        </div>
                      ) : "—"}
                    </td>
                    <td className="table-td text-slate-500">{relativeDate(l.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            pageSize={PAGE_SIZE}
            total={total}
            basePath="/leads"
            searchParams={sp}
          />
        </div>
      )}
    </div>
  );
}
