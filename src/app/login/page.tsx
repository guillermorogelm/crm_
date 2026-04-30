import { signIn } from "@/lib/auth";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; error?: string }>;
}) {
  const session = await auth();
  if (session?.user?.id) redirect("/dashboard");

  const sp = await searchParams;

  async function login(formData: FormData) {
    "use server";
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    const from = String(formData.get("from") ?? "/dashboard");
    await signIn("credentials", {
      email,
      password,
      redirectTo: from || "/dashboard",
    });
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-brand-50 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2">
            <div className="h-9 w-9 rounded-lg bg-brand-600 text-white grid place-items-center font-bold">
              Q
            </div>
            <div className="text-xl font-semibold tracking-tight">QuitoWeb CRM</div>
          </div>
          <p className="text-sm text-slate-500 mt-2">Sign in to your workspace</p>
        </div>

        <div className="card card-pad">
          <form action={login} className="space-y-4">
            <input type="hidden" name="from" value={sp.from ?? "/dashboard"} />
            <div>
              <label className="label">Email</label>
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                className="input"
                placeholder="you@quitoweb.com"
                defaultValue="admin@quitoweb.com"
              />
            </div>
            <div>
              <label className="label">Password</label>
              <input
                name="password"
                type="password"
                required
                autoComplete="current-password"
                className="input"
                placeholder="••••••••"
                defaultValue="admin1234"
              />
            </div>
            {sp.error && (
              <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-2">
                Invalid credentials. Try again.
              </div>
            )}
            <button type="submit" className="btn-primary w-full">
              Sign in
            </button>
          </form>
          <div className="mt-4 text-xs text-slate-500 border-t pt-3">
            Demo accounts:
            <ul className="mt-1 space-y-0.5">
              <li>admin@quitoweb.com / admin1234 (Admin)</li>
              <li>manager@quitoweb.com / manager1234 (Manager)</li>
              <li>rep@quitoweb.com / rep1234 (Sales Rep)</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
