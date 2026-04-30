import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import { createContact } from "@/lib/actions/contacts";
import { requireUser } from "@/lib/rbac";

export default async function NewContactPage({
  searchParams,
}: {
  searchParams: Promise<{ companyId?: string }>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const [users, companies] = await Promise.all([
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    prisma.company.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="p-6 max-w-3xl">
      <PageHeader title="New contact" subtitle="Add a person" />
      <form action={createContact} className="card card-pad space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">First name *</label>
            <input name="firstName" required className="input" />
          </div>
          <div>
            <label className="label">Last name *</label>
            <input name="lastName" required className="input" />
          </div>
          <div>
            <label className="label">Email</label>
            <input name="email" type="email" className="input" />
          </div>
          <div>
            <label className="label">Phone</label>
            <input name="phone" className="input" />
          </div>
          <div>
            <label className="label">Title</label>
            <input name="title" className="input" />
          </div>
          <div>
            <label className="label">LinkedIn</label>
            <input name="linkedinUrl" className="input" />
          </div>
          <div>
            <label className="label">Company</label>
            <select name="companyId" defaultValue={sp.companyId ?? ""} className="select">
              <option value="">—</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Owner</label>
            <select name="ownerId" defaultValue={user.id} className="select">
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Primary contact?</label>
            <label className="flex items-center gap-2 mt-2">
              <input name="isPrimary" type="checkbox" />
              <span className="text-sm">Mark as primary</span>
            </label>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <a href="/contacts" className="btn-secondary">Cancel</a>
          <button type="submit" className="btn-primary">Create contact</button>
        </div>
      </form>
    </div>
  );
}
