import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="card card-pad text-center max-w-md">
        <div className="text-5xl mb-2">403</div>
        <h1 className="text-xl font-semibold mb-2">Access denied</h1>
        <p className="text-slate-600 mb-4">
          Your account doesn&apos;t have permission to view this page.
        </p>
        <Link href="/dashboard" className="btn-primary">
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}
