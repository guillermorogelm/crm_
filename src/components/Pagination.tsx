import Link from "next/link";
import Icon from "@/components/Icon";

export default function Pagination({
  page,
  pageSize,
  total,
  basePath,
  searchParams,
}: {
  page: number;
  pageSize: number;
  total: number;
  basePath: string;
  searchParams: Record<string, string | undefined>;
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (total === 0) return null;

  const buildHref = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(searchParams)) {
      if (k === "page" || v === undefined || v === "") continue;
      sp.set(k, v);
    }
    sp.set("page", String(p));
    return `${basePath}?${sp.toString()}`;
  };

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 bg-slate-50/50 text-xs">
      <div className="text-slate-500">
        {start}–{end} of {total}
      </div>
      <div className="flex items-center gap-1">
        <Link
          href={buildHref(Math.max(1, page - 1))}
          className={`btn-ghost btn-sm ${page <= 1 ? "pointer-events-none opacity-40" : ""}`}
          aria-disabled={page <= 1}
        >
          <Icon name="chevron-down" size={12} className="rotate-90" />
          Prev
        </Link>
        <span className="px-2 text-slate-600">
          Page {page} of {totalPages}
        </span>
        <Link
          href={buildHref(Math.min(totalPages, page + 1))}
          className={`btn-ghost btn-sm ${page >= totalPages ? "pointer-events-none opacity-40" : ""}`}
          aria-disabled={page >= totalPages}
        >
          Next
          <Icon name="chevron-down" size={12} className="-rotate-90" />
        </Link>
      </div>
    </div>
  );
}
