import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import { TASK_PRIORITIES, TASK_TYPES } from "@/lib/constants";
import { createTask } from "@/lib/actions/tasks";
import { requireUser } from "@/lib/rbac";

export default async function NewTaskPage({
  searchParams,
}: {
  searchParams: Promise<{
    companyId?: string;
    contactId?: string;
    leadId?: string;
    dealId?: string;
  }>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const [users, companies, contacts, leads, deals] = await Promise.all([
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    prisma.company.findMany({ orderBy: { name: "asc" } }),
    prisma.contact.findMany({ orderBy: { lastName: "asc" } }),
    prisma.lead.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.deal.findMany({ orderBy: { updatedAt: "desc" } }),
  ]);

  return (
    <div className="p-6 max-w-3xl">
      <PageHeader title="New task" subtitle="Schedule a follow-up or to-do" />
      <form action={createTask} className="card card-pad space-y-4">
        <div>
          <label className="label">Title *</label>
          <input name="title" required className="input" placeholder="Send proposal to Acme" />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea name="description" rows={3} className="textarea" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="label">Type</label>
            <select name="type" className="select" defaultValue="TODO">
              {TASK_TYPES.map((t) => (
                <option key={t.key} value={t.key}>{t.icon} {t.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Priority</label>
            <select name="priority" className="select" defaultValue="MEDIUM">
              {TASK_PRIORITIES.map((p) => (
                <option key={p.key} value={p.key}>{p.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Due date</label>
            <input name="dueAt" type="datetime-local" className="input" />
          </div>
          <div>
            <label className="label">Assignee</label>
            <select name="assigneeId" defaultValue={user.id} className="select">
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
            <label className="label">Contact</label>
            <select name="contactId" defaultValue={sp.contactId ?? ""} className="select">
              <option value="">—</option>
              {contacts.map((c) => (
                <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Lead</label>
            <select name="leadId" defaultValue={sp.leadId ?? ""} className="select">
              <option value="">—</option>
              {leads.map((l) => (
                <option key={l.id} value={l.id}>{l.firstName} {l.lastName}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Deal</label>
            <select name="dealId" defaultValue={sp.dealId ?? ""} className="select">
              <option value="">—</option>
              {deals.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <a href="/tasks" className="btn-secondary">Cancel</a>
          <button type="submit" className="btn-primary">Create task</button>
        </div>
      </form>
    </div>
  );
}
