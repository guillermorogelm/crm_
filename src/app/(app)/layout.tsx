import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import { requireUser } from "@/lib/rbac";
import { signOut } from "@/lib/auth";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  async function logout() {
    "use server";
    await signOut({ redirectTo: "/login" });
  }
  return (
    <div className="min-h-screen flex bg-slate-50">
      <Sidebar role={user.role} />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          user={{ name: user.name, email: user.email, role: user.role }}
          onSignOut={logout}
        />
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
