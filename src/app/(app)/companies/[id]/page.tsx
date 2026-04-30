import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { COMPANY_SIZES, COMPANY_STATUSES, DEAL_STAGES, companyStatusColor, dealStageColor } from "@/lib/constants";
import { updateCompany, deleteCompany } from "@/lib/actions/companies";
import { addNote, logActivity } from "@/lib/actions/activities";
import Badge from "@/components/Badge";
import Link from "next/link";
import ActivityTimeline from "@/components/ActivityTimeline";
import { formatMoney, shortDate } from "@/lib/format";
import { requireUser } from "@/lib/rbac";

export default async function CompanyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const company = await prisma.company.findUnique({
    where: { id },
    include: {
      owner: true,
      contacts: { orderBy: [{ isPrimary: "desc" }, { lastName: "asc" }] },
      deals: { orderBy: { updatedAt: "desc" }, include: { owner: true } },
      activities: {
        take: 50,
        orderBy: { occurredAt: "desc" },
        include: { user: true },
      },
      notes: { orderBy: { createdAt: "desc" }, include: { author: true } },
      tasks: { where: { completedAt: null }, include: { assignee: true } },
    },
  });
  if (!company) notFound();
  const users = await prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" } });

  const updateAction = updateCompany.bind(null, company.id);
  const deleteAction = deleteCompany.bind(null, company.id);
  const noteAction = async (formData: FormData) => {
    "use server";
    await addNote(formData, { companyId: company.id }, `/companies/${company.id}`);
  };
  const activityAction = async (formData: FormData) => {
    "use server";
    await logActivity(formData, { companyId: company.id }, `/companies/${company.id}`);
  };

  const totalPipeline = company.deals
    .filter((d) => d.stage !== "WON" && d.stage !== "LOST")
    .reduce((s, d) => s + d.amount, 0);

  return (
    <div className="p-6 space-y-5">
      <Link href="/companies" className="btn-ghost text-sm">← Companies</Link>
      <div className="flex items-start gap-4">
        <div className="h-14 w-14 rounded-lg bg-brand-100 text-brand-700 grid place-items-center text-xl font-semibold">
          {company.name[0].toUpperCase()}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-semibold tracking-tight">{company.name}</h1>
          <div className="text-sm text-slate-500">
            {company.industry ?? "—"} · {company.size ?? "—"} · {company.country ?? ""}
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <Badge color={companyStatusColor(company.status)}>
              {COMPANY_STATUSES.find((s) => s.key === company.status)?.label}
            </Badge>
            {company.domain && <Badge color="slate">{company.domain}</Badge>}
            <Badge color="brand">Pipeline {formatMoney(totalPipeline)}</Badge>
            <Badge color="violet">{company.deals.length} deals</Badge>
            <Badge color="slate">{company.contacts.length} contacts</Badge>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <div className="card card-pad">
            <h2 className="font-semibold mb-3">Account details</h2>
            <form action={updateAction} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="label">Name</label>
                <input name="name" defaultValue={company.name} required className="input" />
              </div>
              <div>
                <label className="label">Domain</label>
                <input name="domain" defaultValue={company.domain ?? ""} className="input" />
              </div>
              <div>
                <label className="label">Website</label>
                <input name="website" defaultValue={company.website ?? ""} className="input" />
              </div>
              <div>
                <label className="label">Industry</label>
                <input name="industry" defaultValue={company.industry ?? ""} className="input" />
              </div>
              <div>
                <label className="label">Size</label>
                <select name="size" defaultValue={company.size ?? ""} className="select">
                  <option value="">—</option>
                  {COMPANY_SIZES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Status</label>
                <select name="status" defaultValue={company.status} className="select">
                  {COMPANY_STATUSES.map((s) => (
                    <option key={s.key} value={s.key}>{s.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Annual revenue</label>
                <input
                  name="annualRevenue"
                  type="number"
                  defaultValue={company.annualRevenue ?? ""}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Phone</label>
                <input name="phone" defaultValue={company.phone ?? ""} className="input" />
              </div>
              <div>
                <label className="label">Country</label>
                <input name="country" defaultValue={company.country ?? ""} className="input" />
              </div>
              <div>
                <label className="label">City</label>
                <input name="city" defaultValue={company.city ?? ""} className="input" />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Address</label>
                <input name="address" defaultValue={company.address ?? ""} className="input" />
              </div>
              <div>
                <label className="label">Owner</label>
                <select name="ownerId" defaultValue={company.ownerId ?? ""} className="select">
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="label">Description</label>
                <textarea
                  name="description"
                  defaultValue={company.description ?? ""}
                  rows={3}
                  className="textarea"
                />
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
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold">Deals</h2>
              <Link href={`/deals/new?companyId=${company.id}`} className="btn-secondary text-xs">
                + New Deal
              </Link>
            </div>
            {company.deals.length === 0 ? (
              <div className="text-sm text-slate-400">No deals yet</div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {company.deals.map((d) => (
                  <li key={d.id} className="py-2 flex items-center justify-between">
                    <div>
                      <Link href={`/deals/${d.id}`} className="font-medium hover:text-brand-600">
                        {d.name}
                      </Link>
                      <div className="text-xs text-slate-500">
                        {formatMoney(d.amount, d.currency)} ·{" "}
                        {d.expectedCloseDate ? `Close ${shortDate(d.expectedCloseDate)}` : "No close date"}
                        {d.owner ? ` · ${d.owner.name}` : ""}
                      </div>
                    </div>
                    <Badge color={dealStageColor(d.stage)}>
                      {DEAL_STAGES.find((s) => s.key === d.stage)?.label}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="card card-pad">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold">Activity timeline</h2>
            </div>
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
            <ActivityTimeline items={company.activities} />
          </div>
        </div>

        <div className="space-y-5">
          <div className="card card-pad">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold">Contacts</h2>
              <Link href={`/contacts/new?companyId=${company.id}`} className="btn-secondary text-xs">
                + Add
              </Link>
            </div>
            {company.contacts.length === 0 ? (
              <div className="text-sm text-slate-400">No contacts</div>
            ) : (
              <ul className="space-y-2">
                {company.contacts.map((c) => (
                  <li key={c.id} className="text-sm">
                    <Link href={`/contacts/${c.id}`} className="font-medium hover:text-brand-600">
                      {c.firstName} {c.lastName}
                    </Link>
                    {c.isPrimary && <Badge color="green" className="ml-2">Primary</Badge>}
                    <div className="text-xs text-slate-500">
                      {c.title ?? "—"} {c.email ? `· ${c.email}` : ""}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="card card-pad">
            <h2 className="font-semibold mb-3">Open tasks</h2>
            {company.tasks.length === 0 ? (
              <div className="text-sm text-slate-400">None</div>
            ) : (
              <ul className="space-y-2 text-sm">
                {company.tasks.map((t) => (
                  <li key={t.id}>
                    <div className="font-medium">{t.title}</div>
                    <div className="text-xs text-slate-500">
                      {t.dueAt ? `Due ${shortDate(t.dueAt)}` : "No due date"} · {t.assignee?.name ?? "Unassigned"}
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <Link href={`/tasks/new?companyId=${company.id}`} className="btn-secondary text-xs w-full mt-3">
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
              {company.notes.map((n) => (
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
