import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { updateContact, deleteContact } from "@/lib/actions/contacts";
import { addNote, logActivity } from "@/lib/actions/activities";
import Badge from "@/components/Badge";
import Link from "next/link";
import ActivityTimeline from "@/components/ActivityTimeline";
import { shortDate } from "@/lib/format";
import { requireUser } from "@/lib/rbac";

export default async function ContactDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const contact = await prisma.contact.findUnique({
    where: { id },
    include: {
      owner: true,
      company: true,
      activities: { take: 50, orderBy: { occurredAt: "desc" }, include: { user: true } },
      notes: { orderBy: { createdAt: "desc" }, include: { author: true } },
      tasks: { where: { completedAt: null }, include: { assignee: true } },
      deals: { include: { company: true } },
    },
  });
  if (!contact) notFound();

  const [users, companies] = await Promise.all([
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    prisma.company.findMany({ orderBy: { name: "asc" } }),
  ]);

  const updateAction = updateContact.bind(null, contact.id);
  const deleteAction = deleteContact.bind(null, contact.id);
  const noteAction = async (formData: FormData) => {
    "use server";
    await addNote(formData, { contactId: contact.id }, `/contacts/${contact.id}`);
  };
  const activityAction = async (formData: FormData) => {
    "use server";
    await logActivity(formData, { contactId: contact.id }, `/contacts/${contact.id}`);
  };

  return (
    <div className="p-6 space-y-5">
      <Link href="/contacts" className="btn-ghost text-sm">← Contacts</Link>
      <div className="flex items-start gap-4">
        <div className="h-14 w-14 rounded-full bg-brand-100 text-brand-700 grid place-items-center text-lg font-semibold">
          {contact.firstName[0]}
          {contact.lastName[0]}
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {contact.firstName} {contact.lastName}
          </h1>
          <div className="text-sm text-slate-500">
            {contact.title ?? "—"}
            {contact.company ? (
              <>
                {" · "}
                <Link href={`/companies/${contact.company.id}`} className="hover:text-brand-600">
                  {contact.company.name}
                </Link>
              </>
            ) : ""}
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {contact.isPrimary && <Badge color="green">Primary contact</Badge>}
            {contact.email && <Badge color="slate">{contact.email}</Badge>}
            {contact.phone && <Badge color="slate">{contact.phone}</Badge>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <div className="card card-pad">
            <h2 className="font-semibold mb-3">Contact details</h2>
            <form action={updateAction} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="label">First name</label>
                <input name="firstName" defaultValue={contact.firstName} required className="input" />
              </div>
              <div>
                <label className="label">Last name</label>
                <input name="lastName" defaultValue={contact.lastName} required className="input" />
              </div>
              <div>
                <label className="label">Email</label>
                <input name="email" defaultValue={contact.email ?? ""} className="input" />
              </div>
              <div>
                <label className="label">Phone</label>
                <input name="phone" defaultValue={contact.phone ?? ""} className="input" />
              </div>
              <div>
                <label className="label">Title</label>
                <input name="title" defaultValue={contact.title ?? ""} className="input" />
              </div>
              <div>
                <label className="label">LinkedIn</label>
                <input name="linkedinUrl" defaultValue={contact.linkedinUrl ?? ""} className="input" />
              </div>
              <div>
                <label className="label">Company</label>
                <select name="companyId" defaultValue={contact.companyId ?? ""} className="select">
                  <option value="">—</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Owner</label>
                <select name="ownerId" defaultValue={contact.ownerId ?? ""} className="select">
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Primary?</label>
                <label className="flex items-center gap-2 mt-2">
                  <input name="isPrimary" type="checkbox" defaultChecked={contact.isPrimary} />
                  <span className="text-sm">Primary contact</span>
                </label>
              </div>
              <div className="sm:col-span-2 flex justify-between">
                <form action={deleteAction}>
                  <button className="btn-danger text-xs" type="submit">Delete</button>
                </form>
                <button className="btn-primary" type="submit">Save changes</button>
              </div>
            </form>
          </div>

          <div className="card card-pad">
            <h2 className="font-semibold mb-3">Activity timeline</h2>
            <form action={activityAction} className="grid grid-cols-1 sm:grid-cols-4 gap-2 mb-4">
              <select name="type" className="select">
                <option value="CALL">📞 Call</option>
                <option value="EMAIL">✉️ Email</option>
                <option value="MEETING">📅 Meeting</option>
                <option value="NOTE">📝 Note</option>
              </select>
              <input name="subject" placeholder="Subject" className="input sm:col-span-2" required />
              <button className="btn-primary" type="submit">Log</button>
              <textarea name="body" placeholder="Details (optional)" className="textarea sm:col-span-4" rows={2} />
            </form>
            <ActivityTimeline items={contact.activities} />
          </div>
        </div>

        <div className="space-y-5">
          <div className="card card-pad">
            <h2 className="font-semibold mb-3">Deals</h2>
            {contact.deals.length === 0 ? (
              <div className="text-sm text-slate-400">No deals</div>
            ) : (
              <ul className="space-y-2 text-sm">
                {contact.deals.map((d) => (
                  <li key={d.id}>
                    <Link href={`/deals/${d.id}`} className="font-medium hover:text-brand-600">
                      {d.name}
                    </Link>
                    <div className="text-xs text-slate-500">
                      {d.company?.name ?? "—"} · {d.stage}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="card card-pad">
            <h2 className="font-semibold mb-3">Open tasks</h2>
            {contact.tasks.length === 0 ? (
              <div className="text-sm text-slate-400">None</div>
            ) : (
              <ul className="space-y-2 text-sm">
                {contact.tasks.map((t) => (
                  <li key={t.id}>
                    <div className="font-medium">{t.title}</div>
                    <div className="text-xs text-slate-500">
                      {t.dueAt ? `Due ${shortDate(t.dueAt)}` : "No due date"}
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <Link
              href={`/tasks/new?contactId=${contact.id}`}
              className="btn-secondary text-xs w-full mt-3"
            >
              + Add task
            </Link>
          </div>

          <div className="card card-pad">
            <h2 className="font-semibold mb-3">Notes</h2>
            <form action={noteAction} className="mb-3">
              <textarea name="body" rows={3} placeholder="Add a note…" className="textarea" required />
              <button className="btn-primary mt-2 w-full text-xs" type="submit">Save note</button>
            </form>
            <ul className="space-y-2">
              {contact.notes.map((n) => (
                <li key={n.id} className="text-sm border-l-2 border-brand-300 pl-2">
                  <div className="whitespace-pre-wrap">{n.body}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {n.author?.name ?? "—"} · {shortDate(n.createdAt)}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
