import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import Badge from "@/components/Badge";
import { DEAL_STAGES, dealStageColor } from "@/lib/constants";
import { updateDeal, deleteDeal } from "@/lib/actions/deals";
import { addNote, logActivity } from "@/lib/actions/activities";
import ActivityTimeline from "@/components/ActivityTimeline";
import { formatMoney, shortDate } from "@/lib/format";
import { requireUser } from "@/lib/rbac";

export default async function DealDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const deal = await prisma.deal.findUnique({
    where: { id },
    include: {
      owner: true,
      company: true,
      contact: true,
      activities: { take: 50, orderBy: { occurredAt: "desc" }, include: { user: true } },
      notes: { orderBy: { createdAt: "desc" }, include: { author: true } },
      tasks: { where: { completedAt: null }, include: { assignee: true } },
      stageHistory: { orderBy: { changedAt: "desc" }, take: 10 },
    },
  });
  if (!deal) notFound();
  const [users, companies, contacts] = await Promise.all([
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    prisma.company.findMany({ orderBy: { name: "asc" } }),
    prisma.contact.findMany({ orderBy: { lastName: "asc" }, include: { company: true } }),
  ]);

  const updateAction = updateDeal.bind(null, deal.id);
  const deleteAction = deleteDeal.bind(null, deal.id);
  const noteAction = async (formData: FormData) => {
    "use server";
    await addNote(formData, { dealId: deal.id }, `/deals/${deal.id}`);
  };
  const activityAction = async (formData: FormData) => {
    "use server";
    await logActivity(formData, { dealId: deal.id }, `/deals/${deal.id}`);
  };

  return (
    <div className="p-6 space-y-5">
      <Link href="/deals" className="btn-ghost text-sm">← Deals</Link>
      <div className="flex items-start gap-4">
        <div className="h-14 w-14 rounded-lg bg-violet-100 text-violet-700 grid place-items-center text-xl font-semibold">
          💼
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-semibold tracking-tight">{deal.name}</h1>
          <div className="text-sm text-slate-500">
            {deal.company ? (
              <Link href={`/companies/${deal.company.id}`} className="hover:text-brand-600">
                {deal.company.name}
              </Link>
            ) : "No company"}
            {deal.contact ? (
              <>
                {" · "}
                <Link href={`/contacts/${deal.contact.id}`} className="hover:text-brand-600">
                  {deal.contact.firstName} {deal.contact.lastName}
                </Link>
              </>
            ) : ""}
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            <Badge color={dealStageColor(deal.stage)}>
              {DEAL_STAGES.find((s) => s.key === deal.stage)?.label}
            </Badge>
            <Badge color="brand">{formatMoney(deal.amount, deal.currency)}</Badge>
            <Badge color="violet">{deal.probability}% probability</Badge>
            {deal.expectedCloseDate && (
              <Badge color="amber">Close {shortDate(deal.expectedCloseDate)}</Badge>
            )}
            {deal.closedAt && <Badge color="slate">Closed {shortDate(deal.closedAt)}</Badge>}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <div className="card card-pad">
            <h2 className="font-semibold mb-3">Deal details</h2>
            <form action={updateAction} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="label">Name</label>
                <input name="name" defaultValue={deal.name} required className="input" />
              </div>
              <div>
                <label className="label">Amount</label>
                <input
                  name="amount"
                  type="number"
                  min={0}
                  step={100}
                  defaultValue={deal.amount}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Currency</label>
                <select name="currency" defaultValue={deal.currency} className="select">
                  <option>USD</option>
                  <option>EUR</option>
                  <option>GBP</option>
                  <option>CAD</option>
                </select>
              </div>
              <div>
                <label className="label">Stage</label>
                <select name="stage" defaultValue={deal.stage} className="select">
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
                  defaultValue={deal.probability}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Expected close</label>
                <input
                  name="expectedCloseDate"
                  type="date"
                  defaultValue={
                    deal.expectedCloseDate
                      ? new Date(deal.expectedCloseDate).toISOString().slice(0, 10)
                      : ""
                  }
                  className="input"
                />
              </div>
              <div>
                <label className="label">Owner</label>
                <select name="ownerId" defaultValue={deal.ownerId ?? ""} className="select">
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Company</label>
                <select name="companyId" defaultValue={deal.companyId ?? ""} className="select">
                  <option value="">—</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Primary contact</label>
                <select name="contactId" defaultValue={deal.contactId ?? ""} className="select">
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
                <textarea
                  name="description"
                  defaultValue={deal.description ?? ""}
                  rows={3}
                  className="textarea"
                />
              </div>
              {deal.stage === "LOST" && (
                <div className="sm:col-span-2">
                  <label className="label">Lost reason</label>
                  <input name="lostReason" defaultValue={deal.lostReason ?? ""} className="input" />
                </div>
              )}
              <div className="sm:col-span-2 flex justify-between">
                <form action={deleteAction}>
                  <button className="btn-danger text-xs" type="submit">Delete deal</button>
                </form>
                <button className="btn-primary" type="submit">Save changes</button>
              </div>
            </form>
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
            <ActivityTimeline items={deal.activities} />
          </div>
        </div>

        <div className="space-y-5">
          <div className="card card-pad">
            <h2 className="font-semibold mb-3">Stage history</h2>
            {deal.stageHistory.length === 0 ? (
              <div className="text-sm text-slate-400">—</div>
            ) : (
              <ol className="text-sm space-y-1">
                {deal.stageHistory.map((h) => (
                  <li key={h.id} className="text-slate-600">
                    <span className="text-slate-900 font-medium">
                      {h.fromStage ? `${h.fromStage} → ` : ""}{h.toStage}
                    </span>
                    <span className="text-xs text-slate-400 ml-2">
                      {shortDate(h.changedAt)}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="card card-pad">
            <h2 className="font-semibold mb-3">Open tasks</h2>
            {deal.tasks.length === 0 ? (
              <div className="text-sm text-slate-400">None</div>
            ) : (
              <ul className="space-y-2 text-sm">
                {deal.tasks.map((t) => (
                  <li key={t.id}>
                    <div className="font-medium">{t.title}</div>
                    <div className="text-xs text-slate-500">
                      {t.dueAt ? `Due ${shortDate(t.dueAt)}` : "—"} · {t.assignee?.name ?? "Unassigned"}
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <Link
              href={`/tasks/new?dealId=${deal.id}`}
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
              {deal.notes.map((n) => (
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
