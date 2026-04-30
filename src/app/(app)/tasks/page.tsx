import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Badge from "@/components/Badge";
import { TASK_PRIORITIES, TASK_TYPES } from "@/lib/constants";
import { shortDate } from "@/lib/format";
import { toggleTaskComplete, deleteTask } from "@/lib/actions/tasks";
import { requireUser } from "@/lib/rbac";

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; assignee?: string }>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const filter = sp.filter ?? "open";
  const assigneeId = sp.assignee === "me" ? user.id : sp.assignee;

  const now = new Date();
  const where: Record<string, unknown> = {};
  if (filter === "open") where.completedAt = null;
  else if (filter === "overdue") {
    where.completedAt = null;
    where.dueAt = { lt: now };
  } else if (filter === "today") {
    where.completedAt = null;
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
    where.dueAt = { gte: start, lte: end };
  } else if (filter === "completed") {
    where.completedAt = { not: null };
  }
  if (assigneeId) where.assigneeId = assigneeId;

  const [tasks, owners] = await Promise.all([
    prisma.task.findMany({
      where,
      include: { assignee: true, company: true, contact: true, lead: true, deal: true },
      orderBy: [{ completedAt: "asc" }, { dueAt: "asc" }],
      take: 200,
    }),
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="p-6 space-y-5">
      <PageHeader
        title="Tasks"
        subtitle="Stay on top of follow-ups and to-dos"
        actions={
          <Link href="/tasks/new" className="btn-primary">
            + New Task
          </Link>
        }
      />

      <div className="card card-pad flex flex-wrap items-center gap-2 text-sm">
        {[
          { k: "open", label: "Open" },
          { k: "today", label: "Today" },
          { k: "overdue", label: "Overdue" },
          { k: "completed", label: "Completed" },
          { k: "all", label: "All" },
        ].map((f) => (
          <Link
            key={f.k}
            href={`/tasks?filter=${f.k}${assigneeId ? `&assignee=${assigneeId}` : ""}`}
            className={`px-3 py-1 rounded-full ${
              filter === f.k ? "bg-brand-100 text-brand-700" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {f.label}
          </Link>
        ))}
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs text-slate-500">Assignee</span>
          <form>
            <input type="hidden" name="filter" value={filter} />
            <select
              name="assignee"
              defaultValue={sp.assignee ?? ""}
              className="select text-sm py-1"
            >
              <option value="">Anyone</option>
              <option value="me">Me</option>
              {owners.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </form>
        </div>
      </div>

      {tasks.length === 0 ? (
        <div className="card card-pad text-center text-sm text-slate-500 py-10">
          No tasks for this filter.
        </div>
      ) : (
        <div className="card overflow-hidden">
          <ul className="divide-y divide-slate-100">
            {tasks.map((t) => {
              const completed = !!t.completedAt;
              const overdue = !completed && t.dueAt && t.dueAt < now;
              const linkLabel = t.deal
                ? { href: `/deals/${t.deal.id}`, label: t.deal.name }
                : t.lead
                ? { href: `/leads/${t.lead.id}`, label: `${t.lead.firstName} ${t.lead.lastName}` }
                : t.contact
                ? { href: `/contacts/${t.contact.id}`, label: `${t.contact.firstName} ${t.contact.lastName}` }
                : t.company
                ? { href: `/companies/${t.company.id}`, label: t.company.name }
                : null;
              const meta = TASK_TYPES.find((x) => x.key === t.type);
              const prio = TASK_PRIORITIES.find((x) => x.key === t.priority);
              const toggleAction = async () => {
                "use server";
                await toggleTaskComplete(t.id);
              };
              const delAction = async () => {
                "use server";
                await deleteTask(t.id);
              };
              return (
                <li
                  key={t.id}
                  className="flex items-start gap-3 p-3 hover:bg-slate-50 transition"
                >
                  <form action={toggleAction}>
                    <button
                      type="submit"
                      className={`mt-1 h-5 w-5 rounded-full border ${
                        completed
                          ? "bg-emerald-500 border-emerald-500 text-white"
                          : "border-slate-300 hover:border-brand-500"
                      } grid place-items-center text-xs`}
                    >
                      {completed ? "✓" : ""}
                    </button>
                  </form>
                  <div className="flex-1 min-w-0">
                    <div
                      className={`text-sm font-medium ${
                        completed ? "line-through text-slate-400" : "text-slate-900"
                      }`}
                    >
                      <span className="mr-2">{meta?.icon}</span>
                      {t.title}
                    </div>
                    {t.description && (
                      <div className="text-xs text-slate-500 mt-0.5">{t.description}</div>
                    )}
                    <div className="flex items-center flex-wrap gap-2 mt-1.5">
                      {prio && <Badge color={prio.color}>{prio.label}</Badge>}
                      {t.dueAt && (
                        <Badge color={overdue ? "red" : "slate"}>
                          Due {shortDate(t.dueAt)}
                        </Badge>
                      )}
                      <span className="text-xs text-slate-500">
                        {t.assignee?.name ?? "Unassigned"}
                      </span>
                      {linkLabel && (
                        <Link
                          href={linkLabel.href}
                          className="text-xs text-brand-600 hover:underline"
                        >
                          {linkLabel.label}
                        </Link>
                      )}
                    </div>
                  </div>
                  <form action={delAction}>
                    <button type="submit" className="btn-ghost text-xs text-red-600">
                      Delete
                    </button>
                  </form>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
