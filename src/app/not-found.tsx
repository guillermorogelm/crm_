import Link from "next/link";
import Icon from "@/components/Icon";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="card card-pad text-center max-w-md space-y-3 py-10">
        <div className="text-5xl font-bold text-slate-300">404</div>
        <h1 className="text-xl font-semibold">Page not found</h1>
        <p className="text-slate-500 text-sm">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link href="/dashboard" className="btn-primary mx-auto">
          <Icon name="arrow-right" size={14} /> Back to dashboard
        </Link>
      </div>
    </div>
  );
}
