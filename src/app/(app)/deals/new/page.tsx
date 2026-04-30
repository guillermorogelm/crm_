import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import { createDeal } from "@/lib/actions/deals";
import { DEAL_STAGES } from "@/lib/constants";
import { requireUser } from "@/lib/rbac";

export default async function NewDealPage({
  searchParams,
}: {
  searchParams: Promise<{ companyId?: string; contactId?: string }>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const [users, companies, contacts] = await Promise.all([
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    prisma.company.findMany({ orderBy: { name: "asc" } }),
    prisma.contact.findMany({ orderBy: { lastName: "asc" }, include: { company: true } }),
  ]);
  return (
    <div className="p-6 max-w-3xl">
      <PageHeader title="New deal" subtitle="Create a sales opportunity" />
      <form action={createDeal} className="card card-pad space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="label">Name *</label>
            <input name="name" required className="input" placeholder="Acme – Annual SaaS plan" />
          </div>
          <div>
            <label className="label">Amount</label>
            <input name="amount" type="number" min={0} step={100} className="input" defaultValue={0} />
          </div>
          <div>
            <label className="label">Currency</label>
            <select name="currency" defaultValue="USD" className="select">
              <option>USD</option>
              <option>EUR</option>
              <option>GBP</option>
              <option>CAD</option>
            </select>
          </div>
          <div>
            <label className="label">Stage</label>
            <select name="stage" defaultValue="DISCOVERY" className="select">
              {DEAL_STAGES.map((s) => (
                <option key={s.key} value={s.key}>{s.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Probability %</label>
            <input
              name="probability"
              type="number"
              min={0}
              max={100}
              defaultValue={10}
              className="input"
            />
          </div>
          <div>
            <label className="label">Expected close date</label>
            <input name="expectedCloseDate" type="date" className="input" />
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
            <label className="label">Company</label>
            <select name="companyId" defaultValue={sp.companyId ?? ""} className="select">
              <option value="">—</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Primary contact</label>
            <select name="contactId" defaultValue={sp.contactId ?? ""} className="select">
              <option value="">—</option>
              {contacts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.firstName} {c.lastName}
                  {c.company ? ` — ${c.company.name}` : ""}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="label">Description</label>
            <textarea name="description" rows={3} className="textarea" />
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <a href="/deals" className="btn-secondary">Cancel</a>
          <button type="submit" className="btn-primary">Create deal</button>
        </div>
      </form>
    </div>
  );
}
