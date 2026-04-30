import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import { LEAD_SOURCES, LEAD_STATUSES } from "@/lib/constants";
import { createLead } from "@/lib/actions/leads";
import { requireUser } from "@/lib/rbac";

export default async function NewLeadPage() {
  const user = await requireUser();
  const users = await prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="p-6 max-w-3xl">
      <PageHeader title="New lead" subtitle="Capture a new prospect" />
      <form action={createLead} className="card card-pad space-y-4">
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
            <input name="title" className="input" placeholder="e.g. VP of Marketing" />
          </div>
          <div>
            <label className="label">Company</label>
            <input name="companyName" className="input" placeholder="Acme, Inc." />
          </div>
          <div>
            <label className="label">Source</label>
            <select name="source" className="select" defaultValue="WEBSITE">
              {LEAD_SOURCES.map((s) => (
                <option key={s.key} value={s.key}>{s.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Status</label>
            <select name="status" className="select" defaultValue="NEW">
              {LEAD_STATUSES.filter((s) => s.key !== "CONVERTED").map((s) => (
                <option key={s.key} value={s.key}>{s.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Owner</label>
            <select name="ownerId" className="select" defaultValue={user.id}>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Score (0-100)</label>
            <input name="score" type="number" min={0} max={100} defaultValue={0} className="input" />
          </div>
        </div>
        <div>
          <label className="label">Description</label>
          <textarea name="description" rows={3} className="textarea" />
        </div>
        <div className="flex justify-end gap-2">
          <a href="/leads" className="btn-secondary">Cancel</a>
          <button type="submit" className="btn-primary">Create lead</button>
        </div>
      </form>
    </div>
  );
}
