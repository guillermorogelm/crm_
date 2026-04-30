import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import EmptyState from "@/components/EmptyState";
import { relativeDate } from "@/lib/format";

export default async function ContactsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const contacts = await prisma.contact.findMany({
    where: q
      ? {
          OR: [
            { firstName: { contains: q } },
            { lastName: { contains: q } },
            { email: { contains: q } },
          ],
        }
      : undefined,
    include: { company: true, owner: true },
    orderBy: { updatedAt: "desc" },
    take: 200,
  });

  return (
    <div className="p-6 space-y-5">
      <PageHeader
        title="Contacts"
        subtitle="People you talk to"
        actions={
          <Link href="/contacts/new" className="btn-primary">
            + New Contact
          </Link>
        }
      />

      <form className="card card-pad flex gap-3 items-end">
        <div className="flex-1">
          <label className="label">Search</label>
          <input name="q" defaultValue={q} className="input" placeholder="Name or email…" />
        </div>
        <button className="btn-secondary" type="submit">Apply</button>
      </form>

      {contacts.length === 0 ? (
        <EmptyState
          icon="👥"
          title="No contacts"
          action={<Link href="/contacts/new" className="btn-primary">+ New Contact</Link>}
        />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50">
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
                    <Link className="font-medium hover:text-brand-600" href={`/contacts/${c.id}`}>
                      {c.firstName} {c.lastName}
                    </Link>
                  </td>
                  <td className="table-td">{c.title ?? "—"}</td>
                  <td className="table-td">
                    {c.company ? (
                      <Link href={`/companies/${c.company.id}`} className="hover:text-brand-600">
                        {c.company.name}
                      </Link>
                    ) : "—"}
                  </td>
                  <td className="table-td">{c.email ?? "—"}</td>
                  <td className="table-td">{c.phone ?? "—"}</td>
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
