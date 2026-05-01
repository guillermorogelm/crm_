import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import EmptyState from "@/components/EmptyState";
import { relativeDate } from "@/lib/format";
import Avatar from "@/components/Avatar";
import Icon from "@/components/Icon";
import Pagination from "@/components/Pagination";
import Badge from "@/components/Badge";

const PAGE_SIZE = 25;

export default async function ContactsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const page = Math.max(1, Number(sp.page) || 1);

  const where = q
    ? {
        OR: [
          { firstName: { contains: q } },
          { lastName: { contains: q } },
          { email: { contains: q } },
        ],
      }
    : {};

  const [contacts, total] = await Promise.all([
    prisma.contact.findMany({
      where,
      include: { company: true, owner: true },
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.contact.count({ where }),
  ]);

  return (
    <div className="p-6 space-y-5">
      <PageHeader
        title="Contacts"
        subtitle="People you talk to"
        actions={
          <div className="flex items-center gap-2">
            <a href="/api/export/contacts" className="btn-secondary btn-sm">
              <Icon name="download" size={14} /> Export CSV
            </a>
            <Link href="/contacts/new" className="btn-primary btn-sm">
              <Icon name="plus" size={14} /> New Contact
            </Link>
          </div>
        }
      />

      <form className="card card-pad flex gap-3 items-end">
        <div className="flex-1">
          <label className="label">Search</label>
          <div className="relative">
            <Icon name="search" size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              name="q"
              defaultValue={q}
              className="input pl-9"
              placeholder="Name or email…"
            />
          </div>
        </div>
        <button className="btn-secondary" type="submit">
          <Icon name="filter" size={14} /> Apply
        </button>
      </form>

      {contacts.length === 0 ? (
        <EmptyState
          icon="👥"
          title="No contacts"
          action={
            <Link href="/contacts/new" className="btn-primary">
              <Icon name="plus" size={14} /> New Contact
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
                  <th className="table-th">Title</th>
                  <th className="table-th">Company</th>
                  <th className="table-th">Email</th>
                  <th className="table-th">Phone</th>
                  <th className="table-th">Owner</th>
                  <th className="table-th">Updated</th>
                </tr>
              </thead>
              <tbody>
                {contacts.map((c) => (
                  <tr key={c.id} className="table-row">
                    <td className="table-td">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={`${c.firstName} ${c.lastName}`} size="sm" />
                        <div className="min-w-0 flex items-center gap-1.5">
                          <Link
                            className="font-medium hover:text-brand-600"
                            href={`/contacts/${c.id}`}
                          >
                            {c.firstName} {c.lastName}
                          </Link>
                          {c.isPrimary && <Badge color="green">Primary</Badge>}
                        </div>
                      </div>
                    </td>
                    <td className="table-td text-slate-600">{c.title ?? "—"}</td>
                    <td className="table-td">
                      {c.company ? (
                        <Link href={`/companies/${c.company.id}`} className="hover:text-brand-600">
                          {c.company.name}
                        </Link>
                      ) : "—"}
                    </td>
                    <td className="table-td text-slate-600">{c.email ?? "—"}</td>
                    <td className="table-td text-slate-600">{c.phone ?? "—"}</td>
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
            basePath="/contacts"
            searchParams={sp}
          />
        </div>
      )}
    </div>
  );
}
