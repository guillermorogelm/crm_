import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { LEAD_SOURCES, LEAD_STATUSES, leadStatusColor } from "@/lib/constants";
import Badge from "@/components/Badge";
import Link from "next/link";
import { setLeadStatus, updateLead, qualifyLead, convertLead, deleteLead } from "@/lib/actions/leads";
import { addNote, logActivity } from "@/lib/actions/activities";
import ActivityTimeline from "@/components/ActivityTimeline";
import { requireUser } from "@/lib/rbac";
import { shortDate } from "@/lib/format";

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const lead = await prisma.lead.findUnique({
    where: { id },
    include: {
      owner: true,
      company: true,
      contact: true,
      convertedDeal: true,
      activities: {
        orderBy: { occurredAt: "desc" },
        include: { user: true },
        take: 50,
      },
      notes: { orderBy: { createdAt: "desc" }, include: { author: true } },
      tasks: {
        where: { completedAt: null },
        orderBy: { dueAt: "asc" },
        include: { assignee: true },
      },
    },
  });
  if (!lead) notFound();

  const users = await prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" } });
  const updateAction = updateLead.bind(null, lead.id);
  const qualifyAction = qualifyLead.bind(null, lead.id);
  const convertAction = convertLead.bind(null, lead.id);
  const deleteAction = deleteLead.bind(null, lead.id);
  const setStatusAction = async (formData: FormData) => {
    "use server";
    await setLeadStatus(lead.id, String(formData.get("status")));
  };
  const noteAction = async (formData: FormData) => {
    "use server";
    await addNote(formData, { leadId: lead.id }, `/leads/${lead.id}`);
  };
  const activityAction = async (formData: FormData) => {
    "use server";
    await logActivity(formData, { leadId: lead.id }, `/leads/${lead.id}`);
  };

  const initials = `${lead.firstName[0]}${lead.lastName[0]}`.toUpperCase();
  const isConverted = lead.status === "CONVERTED";

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-start gap-4">
        <Link href="/leads" className="btn-ghost text-sm">← Leads</Link>
      </div>
      <div className="flex items-start gap-4">
        <div className="h-14 w-14 rounded-full bg-brand-100 text-brand-700 grid place-items-center text-xl font-semibold">
          {initials}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            {lead.firstName} {lead.lastName}
          </h1>
          <div className="text-sm text-slate-500">
            {lead.title ? `${lead.title} · ` : ""}
            {lead.companyName ?? "Unknown company"}
          </div>
          <div className="flex items-center gap-2 mt-2">
            <Badge color={leadStatusColor(lead.status)}>
              {LEAD_STATUSES.find((s) => s.key === lead.status)?.label}
            </Badge>
            <Badge color="slate">
              Source: {LEAD_SOURCES.find((s) => s.key === lead.source)?.label}
            </Badge>
            <Badge color="brand">Score {lead.score}</Badge>
            {isConverted && lead.convertedDeal && (
              <Link href={`/deals/${lead.convertedDealId}`}>
                <Badge color="green">Converted → {lead.convertedDeal.name}</Badge>
              </Link>
            )}
          </div>
        </div>
        {!isConverted && (
          <form action={setStatusAction} className="flex items-center gap-2">
            <select name="status" defaultValue={lead.status} className="select w-44">
              {LEAD_STATUSES.filter((s) => s.key !== "CONVERTED").map((s) => (
                <option key={s.key} value={s.key}>{s.label}</option>
              ))}
            </select>
            <button className="btn-secondary text-xs" type="submit">Update</button>
          </form>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: details + edit form */}
        <div className="lg:col-span-2 space-y-5">
          <div className="card card-pad">
            <h2 className="font-semibold mb-3">Lead details</h2>
            <form action={updateAction} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="label">First name</label>
                <input name="firstName" defaultValue={lead.firstName} className="input" required />
              </div>
              <div>
                <label className="label">Last name</label>
                <input name="lastName" defaultValue={lead.lastName} className="input" required />
              </div>
              <div>
                <label className="label">Email</label>
                <input name="email" defaultValue={lead.email ?? ""} className="input" />
              </div>
              <div>
                <label className="label">Phone</label>
                <input name="phone" defaultValue={lead.phone ?? ""} className="input" />
              </div>
              <div>
                <label className="label">Title</label>
                <input name="title" defaultValue={lead.title ?? ""} className="input" />
              </div>
              <div>
                <label className="label">Company</label>
                <input name="companyName" defaultValue={lead.companyName ?? ""} className="input" />
              </div>
              <div>
                <label className="label">Source</label>
                <select name="source" defaultValue={lead.source} className="select">
                  {LEAD_SOURCES.map((s) => (
                    <option key={s.key} value={s.key}>{s.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Status</label>
                <select name="status" defaultValue={lead.status} className="select">
                  {LEAD_STATUSES.map((s) => (
                    <option key={s.key} value={s.key}>{s.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Owner</label>
                <select name="ownerId" defaultValue={lead.ownerId ?? ""} className="select">
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Score</label>
                <input
                  name="score"
                  type="number"
                  min={0}
                  max={100}
                  defaultValue={lead.score}
                  className="input"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Description</label>
                <textarea
                  name="description"
                  defaultValue={lead.description ?? ""}
                  rows={3}
                  className="textarea"
                />
              </div>
              <div className="sm:col-span-2 flex justify-between">
                <form action={deleteAction}>
                  <button className="btn-danger text-xs" type="submit">Delete lead</button>
                </form>
                <button type="submit" className="btn-primary">Save changes</button>
              </div>
            </form>
          </div>

          {/* Activity */}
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
              <textarea
                name="body"
                placeholder="Details (optional)"
                className="textarea sm:col-span-4"
                rows={2}
              />
            </form>
            <ActivityTimeline items={lead.activities} />
          </div>
        </div>

        {/* Right: qualify + convert + tasks + notes */}
        <div className="space-y-5">
          {!isConverted && (
            <div className="card card-pad">
              <h2 className="font-semibold mb-3">BANT qualification</h2>
              <form action={qualifyAction} className="space-y-2 text-sm">
                <label className="flex items-center gap-2">
                  <input type="checkbox" name="hasBudget" defaultChecked={!!lead.hasBudget} />
                  Has budget
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" name="hasAuthority" defaultChecked={!!lead.hasAuthority} />
                  Has authority
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" name="hasNeed" defaultChecked={!!lead.hasNeed} />
                  Has need
                </label>
                <div>
                  <label className="label">Timeline</label>
                  <select name="timeline" defaultValue={lead.timeline ?? ""} className="select">
                    <option value="">—</option>
                    <option value="0-3mo">0-3 months</option>
                    <option value="3-6mo">3-6 months</option>
                    <option value="6-12mo">6-12 months</option>
                    <option value=">12mo">12+ months</option>
                  </select>
                </div>
                <button className="btn-primary w-full" type="submit">
                  Re-score & update
                </button>
              </form>
            </div>
          )}

          {!isConverted && (
            <div className="card card-pad">
              <h2 className="font-semibold mb-3">Convert to deal</h2>
              <form action={convertAction} className="space-y-2 text-sm">
                <div>
                  <label className="label">Deal name</label>
                  <input
                    name="dealName"
                    className="input"
                    defaultValue={`${lead.companyName ?? lead.firstName + " " + lead.lastName} — Deal`}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="label">Amount (USD)</label>
                    <input name="amount" type="number" min={0} step={100} className="input" defaultValue={0} />
                  </div>
                  <div>
                    <label className="label">Expected close</label>
                    <input name="expectedCloseDate" type="date" className="input" />
                  </div>
                </div>
                <button className="btn-primary w-full" type="submit">
                  Convert to deal →
                </button>
              </form>
            </div>
          )}

          <div className="card card-pad">
            <h2 className="font-semibold mb-3">Open tasks</h2>
            {lead.tasks.length === 0 ? (
              <div className="text-sm text-slate-400">No open tasks</div>
            ) : (
              <ul className="space-y-2 text-sm">
                {lead.tasks.map((t) => (
                  <li key={t.id} className="flex items-start justify-between">
                    <div>
                      <div className="font-medium">{t.title}</div>
                      <div className="text-xs text-slate-500">
                        {t.dueAt ? `Due ${shortDate(t.dueAt)}` : "No due date"} ·{" "}
                        {t.assignee?.name ?? "Unassigned"}
                      </div>
                    </div>
                    <Badge
                      color={t.priority === "HIGH" ? "red" : t.priority === "MEDIUM" ? "blue" : "slate"}
                    >
                      {t.priority}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
            <Link
              href={`/tasks/new?leadId=${lead.id}`}
              className="btn-secondary w-full mt-3 text-xs"
            >
              + Add task
            </Link>
          </div>

          <div className="card card-pad">
            <h2 className="font-semibold mb-3">Notes</h2>
            <form action={noteAction} className="mb-3">
              <textarea
                name="body"
                rows={3}
                placeholder="Add a note…"
                className="textarea"
                required
              />
              <button className="btn-primary mt-2 w-full text-xs" type="submit">
                Save note
              </button>
            </form>
            <ul className="space-y-2">
              {lead.notes.map((n) => (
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
