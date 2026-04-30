import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import { COMPANY_SIZES, COMPANY_STATUSES } from "@/lib/constants";
import { createCompany } from "@/lib/actions/companies";
import { requireUser } from "@/lib/rbac";

export default async function NewCompanyPage() {
  const user = await requireUser();
  const users = await prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" } });
  return (
    <div className="p-6 max-w-3xl">
      <PageHeader title="New company" subtitle="Add a B2B account" />
      <form action={createCompany} className="card card-pad space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="label">Name *</label>
            <input name="name" required className="input" />
          </div>
          <div>
            <label className="label">Domain</label>
            <input name="domain" className="input" placeholder="acme.com" />
          </div>
          <div>
            <label className="label">Website</label>
            <input name="website" className="input" placeholder="https://acme.com" />
          </div>
          <div>
            <label className="label">Industry</label>
            <input name="industry" className="input" placeholder="SaaS / Healthcare / Retail…" />
          </div>
          <div>
            <label className="label">Size</label>
            <select name="size" className="select" defaultValue="">
              <option value="">—</option>
              {COMPANY_SIZES.map((s) => (
                <option key={s} value={s}>{s} employees</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Status</label>
            <select name="status" className="select" defaultValue="PROSPECT">
              {COMPANY_STATUSES.map((s) => (
                <option key={s.key} value={s.key}>{s.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Annual revenue (USD)</label>
            <input name="annualRevenue" type="number" min={0} step={1000} className="input" />
          </div>
          <div>
            <label className="label">Phone</label>
            <input name="phone" className="input" />
          </div>
          <div>
            <label className="label">Country</label>
            <input name="country" className="input" />
          </div>
          <div>
            <label className="label">City</label>
            <input name="city" className="input" />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Address</label>
            <input name="address" className="input" />
          </div>
          <div>
            <label className="label">Owner</label>
            <select name="ownerId" defaultValue={user.id} className="select">
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="label">Description</label>
          <textarea name="description" rows={3} className="textarea" />
        </div>
        <div className="flex justify-end gap-2">
          <a href="/companies" className="btn-secondary">Cancel</a>
          <button type="submit" className="btn-primary">Create company</button>
        </div>
      </form>
    </div>
  );
}
