import { signOut } from "@/lib/auth";

export default function Topbar({ user }: { user: { name: string; email: string; role: string } }) {
  async function logout() {
    "use server";
    await signOut({ redirectTo: "/login" });
  }
  return (
    <header className="h-14 shrink-0 bg-white border-b border-slate-200 flex items-center justify-between px-5">
      <div className="text-sm text-slate-500">
        Welcome back, <span className="font-medium text-slate-800">{user.name}</span>
      </div>
      <div className="flex items-center gap-3">
        <div className="text-right">
          <div className="text-sm font-medium leading-tight">{user.name}</div>
          <div className="text-[11px] text-slate-500 leading-tight">
            {user.email} · {user.role.toLowerCase().replace("_", " ")}
          </div>
        </div>
        <div className="h-8 w-8 rounded-full bg-brand-100 text-brand-700 grid place-items-center text-sm font-semibold">
          {user.name.split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase()}
        </div>
        <form action={logout}>
          <button type="submit" className="btn-ghost text-xs">
            Sign out
          </button>
        </form>
      </div>
    </header>
  );
}
