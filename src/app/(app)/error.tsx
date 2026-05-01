"use client";

import Icon from "@/components/Icon";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="p-6">
      <div className="card card-pad max-w-lg mx-auto text-center space-y-4 py-10">
        <div className="h-12 w-12 mx-auto rounded-full bg-red-50 text-red-600 grid place-items-center">
          <Icon name="alert" size={24} />
        </div>
        <div>
          <h1 className="text-xl font-semibold">Something went wrong</h1>
          <p className="text-sm text-slate-500 mt-1">
            {error.message || "An unexpected error occurred while loading this page."}
          </p>
          {error.digest && (
            <p className="text-[11px] text-slate-400 mt-2 font-mono">{error.digest}</p>
          )}
        </div>
        <button onClick={reset} className="btn-primary mx-auto">
          <Icon name="refresh" size={14} /> Try again
        </button>
      </div>
    </div>
  );
}
