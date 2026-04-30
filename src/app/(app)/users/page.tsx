import PageHeader from "@/components/PageHeader";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { ROLES } from "@/lib/constants";
import { createUser, setUserActive, setUserRole, resetUserPassword } from "@/lib/actions/users";
import Badge from "@/components/Badge";
import { relativeDate } from "@/lib/format";

export default async function UsersPage() {
  await requireRole(["ADMIN"]);
  const users = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });

  return (
    <div className="p-6 space-y-5">
      <PageHeader title="Users" subtitle="Manage your CRM team and roles" />

      <div className="card card-pad">
        <h2 className="font-semibold mb-3">Add a user</h2>
        <form action={createUser} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          <input name="name" required placeholder="Full name" className="input" />
          <input name="email" type="email" required placeholder="email@quitoweb.com" className="input" />
          <select name="role" defaultValue="SALES_REP" className="select">
            {ROLES.map((r) => (
              <option key={r.key} value={r.key}>{r.label}</option>
            ))}
          </select>
          <input name="password" type="password" required placeholder="Initial password" className="input" />
          <button className="btn-primary" type="submit">Create user</button>
        </form>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <th className="table-th">Name</th>
              <th className="table-th">Email</th>
              <th className="table-th">Role</th>
              <th className="table-th">Status</th>
              <th className="table-th">Created</th>
              <th className="table-th text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const roleAction = async (formData: FormData) => {
                "use server";
                await setUserRole(u.id, String(formData.get("role")));
              };
              const toggleAction = async () => {
                "use server";
                await setUserActive(u.id, !u.active);
              };
              const pwAction = async (formData: FormData) => {
                "use server";
                await resetUserPassword(u.id, formData);
              };
              return (
                <tr key={u.id} className="table-row">
                  <td className="table-td font-medium">{u.name}</td>
                  <td className="table-td">{u.email}</td>
                  <td className="table-td">
                    <form action={roleAction}>
                      <select
                        name="role"
                        defaultValue={u.role}
                        className="select text-xs py-1 w-32"
                      >
                        {ROLES.map((r) => (
                          <option key={r.key} value={r.key}>{r.label}</option>
                        ))}
                      </select>
                      <button type="submit" className="ml-2 btn-secondary text-xs">Update</button>
                    </form>
                  </td>
                  <td className="table-td">
                    {u.active ? <Badge color="green">Active</Badge> : <Badge color="red">Disabled</Badge>}
                  </td>
                  <td className="table-td text-slate-500">{relativeDate(u.createdAt)}</td>
                  <td className="table-td text-right">
                    <div className="flex items-center justify-end gap-2">
                      <form action={pwAction} className="flex items-center gap-1">
                        <input
                          name="password"
                          type="password"
                          placeholder="New password"
                          className="input text-xs py-1 w-32"
                        />
                        <button type="submit" className="btn-secondary text-xs">Reset</button>
                      </form>
                      <form action={toggleAction}>
                        <button
                          type="submit"
                          className={u.active ? "btn-danger text-xs" : "btn-primary text-xs"}
                        >
                          {u.active ? "Disable" : "Enable"}
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="card card-pad">
        <h2 className="font-semibold mb-3">Role permissions</h2>
        <ul className="text-sm space-y-2">
          {ROLES.map((r) => (
            <li key={r.key}>
              <span className="font-medium">{r.label}</span>{" "}
              <span className="text-slate-500">— {r.description}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
