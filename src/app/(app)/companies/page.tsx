import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Badge from "@/components/Badge";
import EmptyState from "@/components/EmptyState";
import { COMPANY_STATUSES, companyStatusColor } from "@/lib/constants";
import { formatMoney, relativeDate } from "@/lib/format";

type Status = (typeof COMPANY_STATUSES)[number]["key"];

export default async function CompaniesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const status = sp.status as Status | undefined;

  const companies = await prisma.company.findMany({
    where: {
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
    },
    include: {
      owner: true,
      _count: { select: { contacts: true, deals: true, leads: true } },
    },
    orderBy: { updatedAt: "desc" },
    take: 200,
  });

  return (
    <div className="p-6 space-y-5">
      <PageHeader
        title="Companies"
        subtitle="Your B2B accounts and prospects"
        actions={
          <Link href="/companies/new" className="btn-primary">
            + New Company
          </Link>
        }
      />

      <form className="card card-pad flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[200px]">
          <label className="label">Search</label>
          <input name="q" defaultValue={q} className="input" placeholder="Name, domain, industry…" />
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
        <button className="btn-secondary" type="submit">Apply</button>
      </form>

      {companies.length === 0 ? (
        <EmptyState
          icon="🏢"
          title="No companies"
          action={<Link href="/companies/new" className="btn-primary">+ New Company</Link>}
        />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50">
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
                    <Link className="font-medium hover:text-brand-600" href={`/companies/${c.id}`}>
                      {c.name}
                    </Link>
                    <div className="text-xs text-slate-500">
                      {c.domain ?? "—"}
                      {c.annualRevenue ? ` · ${formatMoney(c.annualRevenue)} ARR` : ""}
                    </div>
                  </td>
                  <td className="table-td">{c.industry ?? "—"}</td>
                  <td className="table-td">
                    <Badge color={companyStatusColor(c.status)}>
                      {COMPANY_STATUSES.find((s) => s.key === c.status)?.label}
                    </Badge>
                  </td>
                  <td className="table-td">{c._count.contacts}</td>
                  <td className="table-td">{c._count.deals}</td>
                  <td className="table-td">{c.owner?.name ?? "—"}</td>
                  <td className="table-td text-slate-500">{relativeDate(c.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
