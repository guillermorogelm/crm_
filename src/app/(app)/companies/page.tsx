import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Badge from "@/components/Badge";
import EmptyState from "@/components/EmptyState";
import { COMPANY_STATUSES, companyStatusColor } from "@/lib/constants";
import { formatMoney, relativeDate } from "@/lib/format";
import Avatar from "@/components/Avatar";
import Icon from "@/components/Icon";
import Pagination from "@/components/Pagination";

type Status = (typeof COMPANY_STATUSES)[number]["key"];
const PAGE_SIZE = 25;

export default async function CompaniesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const status = sp.status as Status | undefined;
  const page = Math.max(1, Number(sp.page) || 1);

  const where = {
    AND: [
      status ? { status } : {},
      q
        ? {
            OR: [
              { name: { contains: q } },
              { domain: { contains: q } },
              { industry: { contains: q } },
            ],
          }
        : {},
    ],
  };

  const [companies, total] = await Promise.all([
    prisma.company.findMany({
      where,
      include: {
        owner: true,
        _count: { select: { contacts: true, deals: true, leads: true } },
      },
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.company.count({ where }),
  ]);

  return (
    <div className="p-6 space-y-5">
      <PageHeader
        title="Companies"
        subtitle="Your B2B accounts and prospects"
        actions={
          <div className="flex items-center gap-2">
            <a href="/api/export/companies" className="btn-secondary btn-sm">
              <Icon name="download" size={14} /> Export CSV
            </a>
            <Link href="/companies/new" className="btn-primary btn-sm">
              <Icon name="plus" size={14} /> New Company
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
              placeholder="Name, domain, industry…"
            />
          </div>
        </div>
        <div>
          <label className="label">Status</label>
          <select name="status" defaultValue={status ?? ""} className="select">
            <option value="">All</option>
            {COMPANY_STATUSES.map((s) => (
              <option key={s.key} value={s.key}>{s.label}</option>
            ))}
          </select>
        </div>
        <button className="btn-secondary" type="submit">
          <Icon name="filter" size={14} /> Apply
        </button>
      </form>

      {companies.length === 0 ? (
        <EmptyState
          icon="🏢"
          title="No companies"
          action={
            <Link href="/companies/new" className="btn-primary">
              <Icon name="plus" size={14} /> New Company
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
                  <th className="table-th">Industry</th>
                  <th className="table-th">Status</th>
                  <th className="table-th">Contacts</th>
                  <th className="table-th">Deals</th>
                  <th className="table-th">Owner</th>
                  <th className="table-th">Updated</th>
                </tr>
              </thead>
              <tbody>
                {companies.map((c) => (
                  <tr key={c.id} className="table-row">
                    <td className="table-td">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={c.name} size="sm" shape="square" />
                        <div className="min-w-0">
                          <Link
                            className="font-medium hover:text-brand-600"
                            href={`/companies/${c.id}`}
                          >
                            {c.name}
                          </Link>
                          <div className="text-[11px] text-slate-500 truncate">
                            {c.domain ?? "—"}
                            {c.annualRevenue ? ` · ${formatMoney(c.annualRevenue)}` : ""}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="table-td text-slate-600">{c.industry ?? "—"}</td>
                    <td className="table-td">
                      <Badge color={companyStatusColor(c.status)}>
                        {COMPANY_STATUSES.find((s) => s.key === c.status)?.label}
                      </Badge>
                    </td>
                    <td className="table-td tabular-nums">{c._count.contacts}</td>
                    <td className="table-td tabular-nums">{c._count.deals}</td>
                    <td className="table-td">
                      {c.owner ? (
                        <div className="flex items-center gap-2">
                          <Avatar name={c.owner.name} size="xs" />
                          <span>{c.owner.name}</span>
                        </div>
                      ) : "—"}
                    </td>
                    <td className="table-td text-slate-500">{relativeDate(c.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            pageSize={PAGE_SIZE}
            total={total}
            basePath="/companies"
            searchParams={sp}
          />
        </div>
      )}
    </div>
  );
}
