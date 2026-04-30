import PageHeader from "@/components/PageHeader";
import { COMPANY_STATUSES, DEAL_STAGES, LEAD_SOURCES, LEAD_STATUSES, ROLES, TASK_PRIORITIES, TASK_TYPES } from "@/lib/constants";
import { requireRole } from "@/lib/rbac";

export default async function SettingsPage() {
  await requireRole(["ADMIN", "MANAGER"]);
  return (
    <div className="p-6 space-y-5">
      <PageHeader title="Settings" subtitle="Pipelines, sources, and reference data" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title="Deal stages" description="Default sales pipeline">
          <ol className="text-sm space-y-1">
            {DEAL_STAGES.map((s, i) => (
              <li key={s.key} className="flex items-center justify-between py-1 border-b last:border-b-0 border-slate-100">
                <span className="font-medium">{i + 1}. {s.label}</span>
                <span className="text-xs text-slate-500">Default {s.defaultProb}%</span>
              </li>
            ))}
          </ol>
        </Card>

        <Card title="Lead statuses" description="Lead lifecycle">
          <ul className="text-sm space-y-1">
            {LEAD_STATUSES.map((s) => (
              <li key={s.key} className="py-1 border-b last:border-b-0 border-slate-100">{s.label}</li>
            ))}
          </ul>
        </Card>

        <Card title="Lead sources" description="Where leads come from">
          <ul className="text-sm grid grid-cols-2 gap-1">
            {LEAD_SOURCES.map((s) => (
              <li key={s.key} className="py-1">{s.label}</li>
            ))}
          </ul>
        </Card>

        <Card title="Company statuses" description="Account lifecycle">
          <ul className="text-sm space-y-1">
            {COMPANY_STATUSES.map((s) => (
              <li key={s.key} className="py-1 border-b last:border-b-0 border-slate-100">{s.label}</li>
            ))}
          </ul>
        </Card>

        <Card title="Task types" description="Available task types">
          <ul className="text-sm grid grid-cols-2 gap-1">
            {TASK_TYPES.map((t) => (
              <li key={t.key}>{t.icon} {t.label}</li>
            ))}
          </ul>
        </Card>

        <Card title="Task priorities" description="Priority levels">
          <ul className="text-sm space-y-1">
            {TASK_PRIORITIES.map((p) => (
              <li key={p.key} className="py-1 border-b last:border-b-0 border-slate-100">{p.label}</li>
            ))}
          </ul>
        </Card>

        <Card title="Roles" description="Permission tiers">
          <ul className="text-sm space-y-2">
            {ROLES.map((r) => (
              <li key={r.key}>
                <div className="font-medium">{r.label}</div>
                <div className="text-xs text-slate-500">{r.description}</div>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Workspace" description="QuitoWeb CRM">
          <dl className="text-sm space-y-1">
            <Row k="Workspace" v="QuitoWeb" />
            <Row k="Default currency" v="USD" />
            <Row k="Time zone" v="Browser local" />
            <Row k="Storage" v="SQLite (dev) / PostgreSQL (prod)" />
          </dl>
        </Card>
      </div>

      <p className="text-xs text-slate-500">
        Reference values are seeded in code (see <code>src/lib/constants.ts</code>) — extend or
        promote them to DB-backed settings tables if you need editable pipelines per workspace.
      </p>
    </div>
  );
}

function Card({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="card card-pad">
      <h2 className="font-semibold">{title}</h2>
      {description && <p className="text-xs text-slate-500 mb-3">{description}</p>}
      {children}
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between py-1 border-b last:border-b-0 border-slate-100">
      <dt className="text-slate-500">{k}</dt>
      <dd className="font-medium">{v}</dd>
    </div>
  );
}
