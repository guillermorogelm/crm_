import Badge from "@/components/Badge";
import { ACTIVITY_TYPES } from "@/lib/constants";
import { relativeDate } from "@/lib/format";

type Item = {
  id: string;
  type: string;
  subject: string;
  body: string | null;
  occurredAt: Date;
  user: { name: string } | null;
};

export default function ActivityTimeline({ items }: { items: Item[] }) {
  if (items.length === 0) {
    return (
      <div className="text-sm text-slate-400 py-6 text-center">
        No activity yet — log a call, meeting, or email to start the timeline.
      </div>
    );
  }
  return (
    <ol className="relative border-l border-slate-200 ml-3 space-y-5">
      {items.map((a) => {
        const meta = ACTIVITY_TYPES.find((t) => t.key === a.type);
        return (
          <li key={a.id} className="ml-4">
            <span className="absolute -left-2 mt-1.5 h-3 w-3 rounded-full bg-white border-2 border-brand-500" />
            <div className="flex items-center gap-2 text-sm">
              <Badge color={meta?.color ?? "slate"}>
                {meta?.icon} {meta?.label ?? a.type}
              </Badge>
              <span className="text-slate-500 text-xs">
                {a.user?.name ?? "System"} · {relativeDate(a.occurredAt)}
              </span>
            </div>
            <div className="mt-1 text-sm font-medium text-slate-800">{a.subject}</div>
            {a.body && (
              <div className="mt-1 text-sm text-slate-600 whitespace-pre-wrap">{a.body}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
